import math
from typing import Dict, Any, List
from backend.services.supabase_service import supabase_service

def calculate_haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates Haversine distance between two coordinates in kilometers."""
    R = 6371.0 # Earth's radius in km
    
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    
    a = (math.sin(dlat / 2) ** 2 + 
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    
    return R * c

class ResourceAllocationAgent:
    def __init__(self):
        self.db = supabase_service

    def run(self, state: Dict[str, Any]) -> Dict[str, Any]:
        """
        Processes Agricultural Waste reports to match with biomass buyers.
        """
        report = state.get("report", {})
        profile = state.get("profile", {})
        ai_result = state.get("gemini_result", {})
        logs = state.get("logs", [])
        
        logs.append("Resource Allocation Agent: Started processing.")

        if report.get("report_type") != "Agricultural Waste":
            logs.append("Resource Allocation Agent: Report is not agricultural waste. Skipping.")
            return {
                **state,
                "resource_recommendations": {},
                "logs": logs
            }

        # 1. Detect residue & volume
        crop_type = ai_result.get("crop_type", report.get("crop_type", "Unknown"))
        waste_type = ai_result.get("disease_or_waste", "Crop Residue")
        estimated_volume_str = ai_result.get("estimated_volume", "1.0 MT")
        
        # Try to parse numeric volume from string (e.g., "3.5 MT" -> 3.5)
        volume_val = 1.0
        try:
            nums = re.findall(r"\d+\.?\d*", estimated_volume_str)
            if nums:
                volume_val = float(nums[0])
        except Exception:
            pass

        # 2. Find nearest biomass buyers
        report_lat = float(report.get("latitude", 0))
        report_lon = float(report.get("longitude", 0))
        
        buyers = self.db.get_biomass_buyers()
        buyer_matches = []

        for buyer in buyers:
            buyer_lat = float(buyer.get("latitude", 0))
            buyer_lon = float(buyer.get("longitude", 0))
            dist = calculate_haversine(report_lat, report_lon, buyer_lat, buyer_lon)
            
            # Check if buyer accepts this waste type (case-insensitive check)
            accepted_types = [t.lower() for t in buyer.get("accepted_waste_types", [])]
            is_accepted = any(
                crop_type.lower() in t or waste_type.lower() in t or "straw" in t or "husk" in t or "bagasse" in t
                for t in accepted_types
            ) or not accepted_types # fallback if empty
            
            if is_accepted:
                buyer_matches.append({
                    "id": buyer.get("id"),
                    "company_name": buyer.get("company_name"),
                    "contact_person": buyer.get("contact_person"),
                    "phone": buyer.get("phone"),
                    "latitude": buyer_lat,
                    "longitude": buyer_lon,
                    "distance_km": round(dist, 2),
                    "capacity": buyer.get("capacity")
                })

        # Sort buyers by distance
        buyer_matches = sorted(buyer_matches, key=lambda x: x["distance_km"])
        # Take top 3 nearest buyers
        recommended_buyers = buyer_matches[:3]

        # 3. Calculate price estimation (e.g. ₹2000 per MT base price)
        base_price_per_mt = 2200 # INR
        estimated_price = round(volume_val * base_price_per_mt, 2)

        # 4. Generate transport recommendation
        transport_rec = "Tractor Trolley (under 15 km)"
        if recommended_buyers:
            nearest_dist = recommended_buyers[0]["distance_km"]
            if nearest_dist > 50:
                transport_rec = "Medium Duty Truck (Ashok Leyland/Tata 407)"
            elif nearest_dist > 15:
                transport_rec = "Small Commercial Vehicle (Tata Ace/Mahindra Bolero)"

        recommendations = {
            "waste_type": waste_type,
            "crop_type": crop_type,
            "volume_mt": volume_val,
            "estimated_price_inr": estimated_price,
            "transport_recommendation": transport_rec,
            "nearest_buyers": recommended_buyers
        }

        # 5. Create notifications
        if profile:
            user_id = profile.get("id")
            if recommended_buyers and user_id:
                nearest_buyer = recommended_buyers[0]
                message = f"Found {len(recommended_buyers)} biomass buyers for your residue. Nearest: {nearest_buyer['company_name']} ({nearest_buyer['distance_km']} km away). Est. Value: ₹{estimated_price}."
                self.db.create_notification(
                    user_id=user_id,
                    title="Biomass Buyer Match Found",
                    message=message
                )
                logs.append(f"Resource Allocation Agent: Created buyer notification for user {user_id}")

        logs.append(f"Resource Allocation Agent: Finished. Found {len(recommended_buyers)} buyers.")
        
        return {
            **state,
            "resource_recommendations": recommendations,
            "logs": logs
        }

# Helper regex import inside function or global
import re
