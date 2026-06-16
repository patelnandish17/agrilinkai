from typing import Dict, Any, List
from backend.services.supabase_service import supabase_service
from backend.agents.resource_agent import calculate_haversine

class RiskAlertAgent:
    def __init__(self):
        self.db = supabase_service

    def run(self, state: Dict[str, Any]) -> Dict[str, Any]:
        """
        Processes Crop Disease reports to detect outbreaks, generate crop alerts, 
        and notify nearby farmers.
        """
        report = state.get("report", {})
        ai_result = state.get("gemini_result", {})
        logs = state.get("logs", [])
        
        logs.append("Risk Alert Agent: Started processing.")

        if report.get("report_type") != "Crop Disease":
            logs.append("Risk Alert Agent: Report is not a crop disease. Skipping.")
            return {
                **state,
                "risk_alerts": [],
                "logs": logs
            }

        disease_name = ai_result.get("disease_or_waste", "Fungal Infection")
        severity = ai_result.get("severity", "Medium")
        report_lat = float(report.get("latitude", 0))
        report_lon = float(report.get("longitude", 0))

        # 1. Fetch other reports to detect clusters
        all_reports = self.db.get_all_reports()
        nearby_reports = []
        
        for r in all_reports:
            # Skip the current report itself
            if r.get("id") == report.get("id"):
                continue
                
            if r.get("report_type") == "Crop Disease" and r.get("status") != "Resolved":
                r_ai = r.get("ai_result", {})
                r_disease = r_ai.get("disease_or_waste", "Unknown")
                
                # Check if same disease
                if r_disease.lower() == disease_name.lower():
                    r_lat = float(r.get("latitude", 0))
                    r_lon = float(r.get("longitude", 0))
                    dist = calculate_haversine(report_lat, report_lon, r_lat, r_lon)
                    
                    if dist <= 15.0: # 15 km radius
                        nearby_reports.append(r)

        total_affected = len(nearby_reports) + 1 # Include current report
        logs.append(f"Risk Alert Agent: Found {len(nearby_reports)} matching disease reports within 15km.")

        alerts_created = []

        # If multiple disease reports exist within the radius, create an outbreak record and crop alert
        if total_affected >= 2:
            logs.append("Risk Alert Agent: Threshold met (>=2 reports). Registering outbreak cluster.")
            
            # Check if an outbreak cluster already exists for this disease within 15 km
            existing_clusters = self.db.get_outbreak_clusters()
            matching_cluster = None
            
            for cluster in existing_clusters:
                if cluster.get("disease_name").lower() == disease_name.lower():
                    c_lat = float(cluster.get("latitude", 0))
                    c_lon = float(cluster.get("longitude", 0))
                    c_dist = calculate_haversine(report_lat, report_lon, c_lat, c_lon)
                    if c_dist <= 15.0:
                        matching_cluster = cluster
                        break

            if matching_cluster:
                # Update existing cluster count
                cluster_id = matching_cluster["id"]
                new_count = matching_cluster.get("affected_reports", 1) + 1
                self.db.update_outbreak_cluster(cluster_id, {"affected_reports": new_count, "severity": severity})
                logs.append(f"Risk Alert Agent: Updated existing cluster {cluster_id} to {new_count} reports.")
            else:
                # Create a new outbreak cluster
                cluster_data = {
                    "disease_name": disease_name,
                    "latitude": report_lat,
                    "longitude": report_lon,
                    "severity": severity,
                    "affected_reports": total_affected
                }
                new_cluster = self.db.create_outbreak_cluster(cluster_data)
                logs.append(f"Risk Alert Agent: Created new outbreak cluster {new_cluster.get('id')}.")

            # Create an active Crop Alert
            alert_data = {
                "disease_name": disease_name,
                "severity": severity,
                "latitude": report_lat,
                "longitude": report_lon,
                "radius_km": 15.0
            }
            crop_alert = self.db.create_crop_alert(alert_data)
            alerts_created.append(crop_alert)
            logs.append(f"Risk Alert Agent: Created crop alert {crop_alert.get('id')}.")

            # Notify nearby farmers (within 15 km)
            profiles = self.db.get_profiles()
            notified_count = 0
            for profile in profiles:
                if profile.get("role") == "Farmer":
                    f_lat = float(profile.get("latitude") or 0)
                    f_lon = float(profile.get("longitude") or 0)
                    dist = calculate_haversine(report_lat, report_lon, f_lat, f_lon)
                    
                    if dist <= 15.0:
                        # Create notification
                        message = f"URGENT: An outbreak of {disease_name} has been detected within 15km of your location. Monitor your crops immediately."
                        self.db.create_notification(
                            user_id=profile["id"],
                            title="Crop Disease Outbreak Alert",
                            message=message
                        )
                        notified_count += 1
            logs.append(f"Risk Alert Agent: Notified {notified_count} nearby farmers.")

        return {
            **state,
            "risk_alerts": alerts_created,
            "logs": logs
        }
