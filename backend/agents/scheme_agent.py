from typing import Dict, Any, List
from backend.services.supabase_service import supabase_service

class GovernmentSchemeAgent:
    def __init__(self):
        self.db = supabase_service

    def run(self, state: Dict[str, Any]) -> Dict[str, Any]:
        """
        Processes reports to match them with government agricultural schemes,
        saving the matched recommendations.
        """
        report = state.get("report", {})
        profile = state.get("profile", {})
        ai_result = state.get("gemini_result", {})
        logs = state.get("logs", [])

        logs.append("Government Scheme Agent: Started processing.")

        report_type = report.get("report_type")
        crop_type = ai_result.get("crop_type", report.get("crop_type", "Unknown"))
        
        # Fetch all schemes from database
        all_schemes = self.db.get_government_schemes()
        matched_schemes = []

        for scheme in all_schemes:
            scheme_name = scheme.get("scheme_name", "")
            scheme_lower = scheme_name.lower()
            
            # Simple matching criteria based on keywords
            eligible = False
            reason = ""
            instructions = ""

            if report_type == "Agricultural Waste":
                if "crm" in scheme_lower or "residue" in scheme_lower:
                    eligible = True
                    reason = f"Your report describes crop residue ({crop_type}). The CRM Scheme provides up to 80% subsidy for custom hiring centers and 50% for individual farmers to purchase crop residue machinery."
                    instructions = "1. Visit the state agricultural portal. 2. Log in using your Aadhaar. 3. Upload land records and crop details. 4. Apply for the Crop Residue Management machinery subsidy."
                elif "smam" in scheme_lower or "mechanization" in scheme_lower:
                    eligible = True
                    reason = f"Managing agricultural waste requires mechanized solutions. SMAM offers subsidies on tools like straw shredders and happy seeders."
                    instructions = "1. Navigate to the SMAM web portal. 2. Fill out the application form with your farm size details. 3. Choose the machinery and submit your quote."
            
            elif report_type == "Crop Disease":
                if "insurance" in scheme_lower or "fasal bima" in scheme_lower or "pmfby" in scheme_lower:
                    eligible = True
                    reason = f"Your crop ({crop_type}) shows symptoms of {ai_result.get('disease_or_waste', 'disease')}. Under PMFBY, you are eligible for insurance payouts if crop loss exceeds the threshold."
                    instructions = "1. Report the crop damage to your insurance agent or local agriculture officer within 72 hours. 2. Take geotagged photographs of the affected field. 3. Submit a claim form on the PMFBY portal."

            # General scheme matching for farmers
            if "kisan" in scheme_lower or "samman" in scheme_lower:
                if profile.get("role") == "Farmer":
                    eligible = True
                    reason = "As a registered farmer, you are eligible for the PM-KISAN cash transfer scheme of ₹6,000 per year."
                    instructions = "1. Go to the PM-KISAN website. 2. Check beneficiary status. 3. Update your bank account and land registration details if not active."

            if eligible:
                matched_schemes.append({
                    "id": scheme.get("id"),
                    "scheme_name": scheme_name,
                    "description": scheme.get("description"),
                    "eligibility_reason": reason,
                    "application_instructions": instructions,
                    "application_link": scheme.get("application_link")
                })

        logs.append(f"Government Scheme Agent: Matched {len(matched_schemes)} schemes.")

        # Update the report's ai_result in the database to save these recommendations
        if report.get("id"):
            # Combine current ai_result with recommendations
            updated_ai_result = {
                **ai_result,
                "scheme_recommendations": matched_schemes,
                "resource_recommendations": state.get("resource_recommendations", {})
            }
            
            # Persist to database
            try:
                self.db.update_report(
                    report_id=report["id"],
                    updates={"ai_result": updated_ai_result}
                )
                logs.append(f"Government Scheme Agent: Persisted recommendations to database for report {report['id']}.")
            except Exception as e:
                logs.append(f"Government Scheme Agent: Error persisting recommendations: {e}")

        return {
            **state,
            "scheme_recommendations": matched_schemes,
            "logs": logs
        }
