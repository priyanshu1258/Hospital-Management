#!/usr/bin/env python3
"""
MediQueue SimPy Discrete-Event Simulation & Empirical Evaluation Engine
Compares First-In, First-Out (FIFO) vs. MediQueue Multi-Factor Triage Scoring.

Generates:
1. simulator/results/results.csv (detailed replication summary and means)
2. simulator/results/comparison.png (multi-panel bar chart)
3. simulator/results/sensitivity.png (arrival rate stress-test sweep)
"""

import os
import math
import random
import yaml
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import simpy

# Set random seeds for reproducibility
np.random.seed(42)
random.seed(42)

def load_config(config_path="config.yaml"):
    if not os.path.isabs(config_path):
        # Look in current dir, or script dir
        script_dir = os.path.dirname(os.path.abspath(__file__))
        alt_path = os.path.join(script_dir, config_path)
        if os.path.exists(config_path):
            with open(config_path, "r") as f:
                return yaml.safe_load(f)
        elif os.path.exists(alt_path):
            with open(alt_path, "r") as f:
                return yaml.safe_load(f)
    with open(config_path, "r") as f:
        return yaml.safe_load(f)

def calculate_gini(values):
    """Calculates Gini coefficient of an array of waiting times."""
    if len(values) == 0:
        return 0.0
    arr = np.sort(np.array(values, dtype=float))
    n = len(arr)
    total = np.sum(arr)
    if total == 0:
        return 0.0
    index = np.arange(1, n + 1)
    return float((2.0 * np.sum(index * arr) - (n + 1) * total) / (n * total))

class Patient:
    def __init__(self, pid, arrival_time, priority, p_type, is_no_show, est_service_min=12):
        self.pid = pid
        self.arrival_time = arrival_time
        self.priority = priority # 0=STAT, 1=Urgent, 2=Appointment/Standard, 3=Walkin
        self.type = p_type # 'appointment' or 'walkin'
        self.is_no_show = is_no_show
        self.est_service_min = est_service_min
        self.start_time = None
        self.service_time = 0.0
        self.wait_time = None
        self.status = "waiting"

    def compute_score(self, current_time, aging_rate=2.05):
        """
        Exact implementation of MediQueue queueEngine.ts computeScore:
        Score = 100 * (4 - priority) + agingRate * agingMin + 5 * isAppointment - 2 * (serviceMin / 60)
        """
        priority_term = 100.0 * (4 - self.priority)
        aging_min = max(0.0, current_time - self.arrival_time)
        aging_term = aging_rate * aging_min
        appointment_term = 5.0 if self.type == "appointment" else 0.0
        service_penalty = 2.0 * (self.est_service_min / 60.0)
        return priority_term + aging_term + appointment_term - service_penalty

class HospitalOPD:
    def __init__(self, env, num_doctors, strategy, service_mean, service_sigma, no_show_rate):
        self.env = env
        self.num_doctors = num_doctors
        self.strategy = strategy # 'fifo' or 'optimized'
        self.service_mean = service_mean
        self.service_sigma = service_sigma
        self.no_show_rate = no_show_rate
        
        # Lognormal parameters: E[X] = exp(mu + sigma^2 / 2) -> mu = ln(mean) - sigma^2 / 2
        self.mu = math.log(service_mean) - (service_sigma ** 2) / 2.0
        self.sigma = service_sigma
        
        self.waiting_queue = []
        self.completed_patients = []
        self.no_show_patients = []
        self.doctor_busy_time = [0.0] * num_doctors
        self.new_patient_event = env.event()

    def add_patient(self, patient):
        self.waiting_queue.append(patient)
        if not self.new_patient_event.triggered:
            self.new_patient_event.succeed()
            self.new_patient_event = self.env.event()

    def select_next_patient(self):
        if not self.waiting_queue:
            return None
        
        if self.strategy == "fifo":
            # Earliest arrival time
            best_idx = 0
            best_time = self.waiting_queue[0].arrival_time
            for idx, p in enumerate(self.waiting_queue):
                if p.arrival_time < best_time:
                    best_time = p.arrival_time
                    best_idx = idx
            return self.waiting_queue.pop(best_idx)
        
        elif self.strategy == "optimized":
            # Highest dynamic priority score
            now = self.env.now
            best_idx = 0
            best_score = self.waiting_queue[0].compute_score(now)
            for idx, p in enumerate(self.waiting_queue):
                score = p.compute_score(now)
                if score > best_score:
                    best_score = score
                    best_idx = idx
            return self.waiting_queue.pop(best_idx)
        else:
            raise ValueError(f"Unknown strategy: {self.strategy}")

    def doctor_process(self, doc_id):
        while True:
            patient = self.select_next_patient()
            if patient is None:
                # Wait until new patient arrives
                yield self.new_patient_event
                continue

            # Doctor calls patient
            patient.start_time = self.env.now
            patient.wait_time = patient.start_time - patient.arrival_time

            if patient.is_no_show:
                # 5 minute timeout window before doctor reaps no-show and frees chamber
                reap_time = 5.0
                yield self.env.timeout(reap_time)
                self.doctor_busy_time[doc_id] += reap_time
                patient.status = "no_show"
                self.no_show_patients.append(patient)
            else:
                # Consultation duration sampled from lognormal distribution
                service_duration = max(3.0, np.random.lognormal(self.mu, self.sigma))
                patient.service_time = service_duration
                yield self.env.timeout(service_duration)
                self.doctor_busy_time[doc_id] += service_duration
                patient.status = "done"
                self.completed_patients.append(patient)

def patient_generator(env, opd, arrival_rate_per_hour, priority_mix, no_show_rate, sim_duration_min):
    """Generates Poisson arrivals with priority mix distribution."""
    # arrival_rate_per_hour patients/hr -> lambda = arrival_rate_per_hour / 60.0 patients/min
    lam = arrival_rate_per_hour / 60.0
    pid = 1

    priorities = [0, 1, 2, 3]
    probs = [priority_mix[0], priority_mix[1], priority_mix[2], priority_mix[3]]

    while env.now < sim_duration_min:
        # Exponential inter-arrival time
        inter_arrival = np.random.exponential(1.0 / lam)
        yield env.timeout(inter_arrival)

        if env.now >= sim_duration_min:
            break

        p_prio = np.random.choice(priorities, p=probs)
        is_no_show = (np.random.random() < no_show_rate)
        p_type = "appointment" if (p_prio == 2 and np.random.random() < 0.6) else "walkin"

        patient = Patient(
            pid=pid,
            arrival_time=env.now,
            priority=p_prio,
            p_type=p_type,
            is_no_show=is_no_show,
            est_service_min=12
        )
        pid += 1
        opd.add_patient(patient)

def run_single_simulation(strategy, seed, config, arrival_rate_override=None):
    np.random.seed(seed)
    random.seed(seed)

    env = simpy.Environment()
    sim_hours = config.get("sim_hours", 8)
    sim_duration = sim_hours * 60.0
    num_doctors = config.get("num_doctors", 3)
    arrival_rate = arrival_rate_override or config.get("arrival_rate", 12)
    service_mean = config.get("service_mean", 12)
    service_sigma = config.get("service_sigma", 0.4)
    priority_mix = {int(k): v for k, v in config.get("priority_mix", {0: 0.05, 1: 0.15, 2: 0.40, 3: 0.40}).items()}
    no_show_rate = config.get("no_show_rate", 0.10)

    opd = HospitalOPD(env, num_doctors, strategy, service_mean, service_sigma, no_show_rate)

    # Launch doctor processes
    for d in range(num_doctors):
        env.process(opd.doctor_process(d))

    # Launch arrival process
    env.process(patient_generator(env, opd, arrival_rate, priority_mix, no_show_rate, sim_duration))

    # Run simulation
    env.run(until=sim_duration)

    served = [p for p in opd.completed_patients if p.wait_time is not None]
    waits = [p.wait_time for p in served]

    if len(waits) == 0:
        return {
            "strategy": strategy,
            "seed": seed,
            "avg_wait": 0.0,
            "median_wait": 0.0,
            "p90_wait": 0.0,
            "max_wait": 0.0,
            "p0_avg_wait": 0.0,
            "p1_avg_wait": 0.0,
            "p2_avg_wait": 0.0,
            "p3_avg_wait": 0.0,
            "doctor_utilization": 0.0,
            "throughput": 0,
            "gini_wait": 0.0,
            "no_show_count": len(opd.no_show_patients),
        }

    waits_arr = np.array(waits)
    
    # Priority breakdown
    p0_waits = [p.wait_time for p in served if p.priority == 0]
    p1_waits = [p.wait_time for p in served if p.priority == 1]
    p2_waits = [p.wait_time for p in served if p.priority == 2]
    p3_waits = [p.wait_time for p in served if p.priority == 3]

    total_doc_time = sum(opd.doctor_busy_time)
    max_doc_time = num_doctors * sim_duration
    utilization = min(1.0, total_doc_time / max_doc_time) * 100.0

    return {
        "strategy": strategy,
        "seed": seed,
        "avg_wait": float(np.mean(waits_arr)),
        "median_wait": float(np.median(waits_arr)),
        "p90_wait": float(np.percentile(waits_arr, 90)),
        "max_wait": float(np.max(waits_arr)),
        "p0_avg_wait": float(np.mean(p0_waits)) if p0_waits else 0.0,
        "p1_avg_wait": float(np.mean(p1_waits)) if p1_waits else 0.0,
        "p2_avg_wait": float(np.mean(p2_waits)) if p2_waits else 0.0,
        "p3_avg_wait": float(np.mean(p3_waits)) if p3_waits else 0.0,
        "doctor_utilization": float(utilization),
        "throughput": len(served),
        "gini_wait": float(calculate_gini(waits_arr)),
        "no_show_count": len(opd.no_show_patients),
    }

def run_evaluation(config, results_dir):
    replications = config.get("replications", 30)
    print(f"[Simulator] Running {replications} replications for FIFO vs. Optimized...")

    records = []
    base_seed = 1000

    for rep in range(replications):
        seed = base_seed + rep
        fifo_res = run_single_simulation("fifo", seed, config)
        records.append(fifo_res)
        
        opt_res = run_single_simulation("optimized", seed, config)
        records.append(opt_res)

    df = pd.DataFrame(records)
    csv_path = os.path.join(results_dir, "results.csv")
    df.to_csv(csv_path, index=False)
    print(f"[Simulator] Detailed simulation metrics saved to: {csv_path}")

    # Summary Statistics
    summary = df.groupby("strategy").agg({
        "avg_wait": ["mean", "std"],
        "median_wait": ["mean"],
        "p90_wait": ["mean"],
        "max_wait": ["mean"],
        "p0_avg_wait": ["mean"],
        "p1_avg_wait": ["mean"],
        "p2_avg_wait": ["mean"],
        "p3_avg_wait": ["mean"],
        "doctor_utilization": ["mean"],
        "throughput": ["mean"],
        "gini_wait": ["mean"]
    })
    print("\n" + "="*70)
    print("SIMULATION SUMMARY RESULTS (Mean over 30 Replications)")
    print("="*70)
    print(summary.to_string())
    print("="*70 + "\n")

    return df

def generate_comparison_chart(df, results_dir):
    """Generates comparison.png bar chart."""
    chart_path = os.path.join(results_dir, "comparison.png")
    
    fifo_means = df[df["strategy"] == "fifo"].mean(numeric_only=True)
    opt_means = df[df["strategy"] == "optimized"].mean(numeric_only=True)

    metrics = [
        ("Overall Wait (min)", "avg_wait"),
        ("P90 Wait (min)", "p90_wait"),
        ("P0 Emergency (min)", "p0_avg_wait"),
        ("P1 Urgent (min)", "p1_avg_wait"),
        ("Fairness (Gini x100)", "gini_wait_scaled"),
        ("Doc Util (%)", "doctor_utilization"),
    ]

    labels = [m[0] for m in metrics]
    fifo_vals = []
    opt_vals = []

    for name, col in metrics:
        if col == "gini_wait_scaled":
            fifo_vals.append(fifo_means["gini_wait"] * 100.0)
            opt_vals.append(opt_means["gini_wait"] * 100.0)
        else:
            fifo_vals.append(fifo_means[col])
            opt_vals.append(opt_means[col])

    x = np.arange(len(labels))
    width = 0.35

    fig, ax = plt.subplots(figsize=(11, 6), dpi=150)
    
    # Modern clinical palette: Slate/Gray for FIFO vs. Brand Blue for Optimized
    rects1 = ax.bar(x - width/2, fifo_vals, width, label="Baseline FIFO", color="#94A3B8", edgecolor="#64748B", linewidth=1.2)
    rects2 = ax.bar(x + width/2, opt_vals, width, label="MediQueue Optimized", color="#2563EB", edgecolor="#1D4ED8", linewidth=1.2)

    ax.set_title("Empirical OPD Scheduling Performance: Baseline FIFO vs. MediQueue (30 Replications)", fontsize=13, fontweight="bold", pad=15)
    ax.set_ylabel("Measured Metric Value", fontsize=11, fontweight="medium")
    ax.set_xticks(x)
    ax.set_xticklabels(labels, fontsize=10, fontweight="medium")
    ax.legend(frameon=True, facecolor="white", edgecolor="#CBD5E1", fontsize=10)
    ax.grid(axis="y", linestyle="--", alpha=0.5)
    ax.set_axisbelow(True)

    # Value labels on top of bars
    for rect in rects1:
        height = rect.get_height()
        ax.annotate(f"{height:.1f}",
                    xy=(rect.get_x() + rect.get_width() / 2, height),
                    xytext=(0, 3), textcoords="offset points",
                    ha="center", va="bottom", fontsize=8, color="#475569", fontweight="semibold")

    for rect in rects2:
        height = rect.get_height()
        ax.annotate(f"{height:.1f}",
                    xy=(rect.get_x() + rect.get_width() / 2, height),
                    xytext=(0, 3), textcoords="offset points",
                    ha="center", va="bottom", fontsize=8, color="#1E40AF", fontweight="bold")

    plt.tight_layout()
    plt.savefig(chart_path)
    plt.close()
    print(f"[Simulator] Comparison bar chart saved to: {chart_path}")

def generate_sensitivity_chart(config, results_dir):
    """Sweeps arrival rate from 6 to 20 patients/hr and plots sensitivity.png."""
    chart_path = os.path.join(results_dir, "sensitivity.png")
    arrival_rates = [6, 8, 10, 12, 14, 16, 18, 20]
    reps_per_rate = 5 # 5 seeds per rate for fast sweep

    print(f"[Simulator] Running sensitivity analysis sweep over arrival rates {arrival_rates}...")

    fifo_curve = []
    opt_curve = []
    fifo_p0 = []
    opt_p0 = []

    for rate in arrival_rates:
        fifo_waits = []
        opt_waits = []
        fifo_p0_waits = []
        opt_p0_waits = []

        for r in range(reps_per_rate):
            seed = 5000 + r
            f_res = run_single_simulation("fifo", seed, config, arrival_rate_override=rate)
            o_res = run_single_simulation("optimized", seed, config, arrival_rate_override=rate)
            
            fifo_waits.append(f_res["avg_wait"])
            opt_waits.append(o_res["avg_wait"])
            fifo_p0_waits.append(f_res["p0_avg_wait"])
            opt_p0_waits.append(o_res["p0_avg_wait"])

        fifo_curve.append(np.mean(fifo_waits))
        opt_curve.append(np.mean(opt_waits))
        fifo_p0.append(np.mean(fifo_p0_waits))
        opt_p0.append(np.mean(opt_p0_waits))

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5.5), dpi=150)

    # Plot 1: Overall Average Wait Time vs Arrival Rate
    ax1.plot(arrival_rates, fifo_curve, marker="o", linewidth=2.2, color="#64748B", label="FIFO (Overall Mean Wait)")
    ax1.plot(arrival_rates, opt_curve, marker="s", linewidth=2.5, color="#2563EB", label="MediQueue Optimized (Overall Mean)")
    ax1.set_title("Overall Mean Wait Time vs. Patient Arrival Intensity", fontsize=11, fontweight="bold")
    ax1.set_xlabel("Arrival Rate (Patients / Hour)", fontsize=10)
    ax1.set_ylabel("Mean Waiting Time (minutes)", fontsize=10)
    ax1.grid(True, linestyle="--", alpha=0.5)
    ax1.legend(frameon=True, facecolor="white", edgecolor="#CBD5E1")

    # Plot 2: P0 Emergency Wait Time vs Arrival Rate
    ax2.plot(arrival_rates, fifo_p0, marker="^", linewidth=2.2, linestyle="--", color="#DC2626", label="FIFO Emergency P0 Wait")
    ax2.plot(arrival_rates, opt_p0, marker="D", linewidth=2.5, color="#16A34A", label="MediQueue Emergency P0 Wait")
    ax2.set_title("Critical Emergency (P0) Wait Time Under System Load", fontsize=11, fontweight="bold")
    ax2.set_xlabel("Arrival Rate (Patients / Hour)", fontsize=10)
    ax2.set_ylabel("P0 Waiting Time (minutes)", fontsize=10)
    ax2.grid(True, linestyle="--", alpha=0.5)
    ax2.legend(frameon=True, facecolor="white", edgecolor="#CBD5E1")

    plt.suptitle("MediQueue System Scalability & Stress-Test Sensitivity Analysis", fontsize=13, fontweight="bold", y=1.02)
    plt.tight_layout()
    plt.savefig(chart_path)
    plt.close()
    print(f"[Simulator] Sensitivity analysis chart saved to: {chart_path}")

def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    config_file = os.path.join(script_dir, "config.yaml")
    results_dir = os.path.join(script_dir, "results")
    os.makedirs(results_dir, exist_ok=True)

    config = load_config(config_file)
    print(f"[Simulator] Configuration loaded: {config}")

    df = run_evaluation(config, results_dir)
    generate_comparison_chart(df, results_dir)
    generate_sensitivity_chart(config, results_dir)

    print("\n[Simulator] Execution complete! All simulation results and charts generated.")

if __name__ == "__main__":
    main()
