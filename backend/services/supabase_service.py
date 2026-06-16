import os
from dotenv import load_dotenv
from supabase import create_client, Client
from typing import List, Dict, Any, Optional

# Load environment variables from backend/.env relative to this file
env_path = os.path.join(os.path.dirname(__file__), '..', '.env')
load_dotenv(dotenv_path=env_path)

class SupabaseService:
    def __init__(self):
        self.url = os.getenv("SUPABASE_URL")
        self.key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_KEY")
        if not self.url or not self.key:
            raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY/SUPABASE_KEY must be configured in environment variables.")
        self.client: Client = create_client(self.url, self.key)

    def get_profile(self, user_id: str) -> Optional[Dict[str, Any]]:
        try:
            response = self.client.table("profiles").select("*").eq("id", user_id).execute()
            if response.data:
                return response.data[0]
            return None
        except Exception as e:
            print(f"Error fetching profile: {e}")
            return None

    def get_profiles(self) -> List[Dict[str, Any]]:
        try:
            response = self.client.table("profiles").select("*").execute()
            return response.data or []
        except Exception as e:
            print(f"Error fetching profiles: {e}")
            return []

    def get_report(self, report_id: str) -> Optional[Dict[str, Any]]:
        try:
            response = self.client.table("reports").select("*").eq("id", report_id).execute()
            if response.data:
                return response.data[0]
            return None
        except Exception as e:
            print(f"Error fetching report {report_id}: {e}")
            return None

    def get_all_reports(self, user_id: Optional[str] = None) -> List[Dict[str, Any]]:
        try:
            query = self.client.table("reports").select("*")
            if user_id:
                query = query.eq("user_id", user_id)
            response = query.order("created_at", desc=True).execute()
            return response.data or []
        except Exception as e:
            print(f"Error fetching all reports: {e}")
            return []

    def create_report(self, report_data: Dict[str, Any]) -> Dict[str, Any]:
        try:
            response = self.client.table("reports").insert(report_data).execute()
            if response.data:
                return response.data[0]
            raise Exception("No data returned on report insertion")
        except Exception as e:
            print(f"Error creating report: {e}")
            raise e

    def update_report(self, report_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        try:
            response = self.client.table("reports").update(updates).eq("id", report_id).execute()
            if response.data:
                return response.data[0]
            raise Exception(f"Failed to update report {report_id}")
        except Exception as e:
            print(f"Error updating report {report_id}: {e}")
            raise e

    def create_notification(self, user_id: str, title: str, message: str) -> Dict[str, Any]:
        try:
            notification = {"user_id": user_id, "title": title, "message": message, "read": False}
            response = self.client.table("notifications").insert(notification).execute()
            if response.data:
                return response.data[0]
            raise Exception("No data returned on notification insertion")
        except Exception as e:
            print(f"Error creating notification: {e}")
            raise e

    def get_notifications(self, user_id: str) -> List[Dict[str, Any]]:
        try:
            response = self.client.table("notifications").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()
            return response.data or []
        except Exception as e:
            print(f"Error fetching notifications: {e}")
            return []

    def mark_notification_read(self, notification_id: str, user_id: str) -> Dict[str, Any]:
        try:
            response = self.client.table("notifications").update({"read": True}).eq("id", notification_id).eq("user_id", user_id).execute()
            if response.data:
                return response.data[0]
            raise Exception(f"Failed to mark notification {notification_id} as read")
        except Exception as e:
            print(f"Error marking notification as read: {e}")
            raise e

    def mark_all_notifications_read(self, user_id: str) -> List[Dict[str, Any]]:
        try:
            response = self.client.table("notifications").update({"read": True}).eq("user_id", user_id).execute()
            return response.data or []
        except Exception as e:
            print(f"Error marking all notifications as read: {e}")
            raise e

    def delete_notification(self, notification_id: str, user_id: str) -> bool:
        try:
            response = self.client.table("notifications").delete().eq("id", notification_id).eq("user_id", user_id).execute()
            return True
        except Exception as e:
            print(f"Error deleting notification: {e}")
            return False

    def get_biomass_buyers(self) -> List[Dict[str, Any]]:
        try:
            response = self.client.table("biomass_buyers").select("*").execute()
            return response.data or []
        except Exception as e:
            print(f"Error fetching biomass buyers: {e}")
            return []

    def get_government_schemes(self) -> List[Dict[str, Any]]:
        try:
            response = self.client.table("government_schemes").select("*").execute()
            return response.data or []
        except Exception as e:
            print(f"Error fetching government schemes: {e}")
            return []

    def create_crop_alert(self, alert_data: Dict[str, Any]) -> Dict[str, Any]:
        try:
            response = self.client.table("crop_alerts").insert(alert_data).execute()
            if response.data:
                return response.data[0]
            raise Exception("No data returned on crop alert insertion")
        except Exception as e:
            print(f"Error creating crop alert: {e}")
            raise e

    def get_crop_alerts(self) -> List[Dict[str, Any]]:
        try:
            response = self.client.table("crop_alerts").select("*").order("created_at", desc=True).execute()
            return response.data or []
        except Exception as e:
            print(f"Error fetching crop alerts: {e}")
            return []

    def get_outbreak_clusters(self) -> List[Dict[str, Any]]:
        try:
            response = self.client.table("outbreak_clusters").select("*").order("created_at", desc=True).execute()
            return response.data or []
        except Exception as e:
            print(f"Error fetching outbreak clusters: {e}")
            return []

    def create_outbreak_cluster(self, cluster_data: Dict[str, Any]) -> Dict[str, Any]:
        try:
            response = self.client.table("outbreak_clusters").insert(cluster_data).execute()
            if response.data:
                return response.data[0]
            raise Exception("No data returned on outbreak cluster insertion")
        except Exception as e:
            print(f"Error creating outbreak cluster: {e}")
            raise e

    def update_outbreak_cluster(self, cluster_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        try:
            response = self.client.table("outbreak_clusters").update(updates).eq("id", cluster_id).execute()
            if response.data:
                return response.data[0]
            raise Exception(f"Failed to update outbreak cluster {cluster_id}")
        except Exception as e:
            print(f"Error updating outbreak cluster {cluster_id}: {e}")
            raise e

# Create a singleton instance
supabase_service = SupabaseService()
