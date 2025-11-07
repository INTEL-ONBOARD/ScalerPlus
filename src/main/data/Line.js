import axios from "axios";

const API_URL = "/api/v1/linemaster";

const TEMP_TOKEN = "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIxa0ZvVVpzaVpndHBleHhzSGg0RW92XzlkdmtvRTl6bkhOYU9ZT0FYdjlrIn0.eyJleHAiOjE3NjI1NjQyMDAsImlhdCI6MTc2MjUyODIwMCwianRpIjoiOTczMDA1OGYtOWZkYy00ZmM5LWI2NTEtMjI5MDAxODMxMjcxIiwiaXNzIjoiaHR0cHM6Ly9pYW0uY29kZWh1Yi5sazo4NDQzL3JlYWxtcy9lcnAiLCJhdWQiOlsicmVhbG0tbWFuYWdlbWVudCIsImFjY291bnQiXSwic3ViIjoiN2M0OTdhMDQtY2JlYy00NThiLWEyZjItNmEwODFkYWJjOGRjIiwidHlwIjoiQmVhcmVyIiwiYXpwIjoidGVhLWNvb3AiLCJzaWQiOiIwNDAzNTE0Ni1jNTAxLTQ4YTQtYTczNS04NzI0N2Y1YWUyNWIiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbIioiXSwicmVhbG1fYWNjZXNzIjp7InJvbGVzIjpbInBlcm1pc3Npb246Y3JlYXRlOm1lbWJlciIsInBlcm1pc3Npb246ZGVsZXRlOmxpbmVtYXN0ZXJmb3JtIiwicGVybWlzc2lvbjp2aWV3OmdyZWVubGVhZiIsInBlcm1pc3Npb246dmlldzp0aGlyZHBhcnR5bWVtYmVyIiwicGVybWlzc2lvbjpkZWxldGU6bWVtYmVyIiwicGVybWlzc2lvbjpjcmVhdGU6bGluZW1hc3RlciIsInBlcm1pc3Npb246Y3JlYXRlOmFkZGl0aW9uIiwicGVybWlzc2lvbjp2aWV3OmxvYW4iLCJwZXJtaXNzaW9uOnZpZXc6ZmFjdG9yeSIsInBlcm1pc3Npb246dXBkYXRlOnVzZXIiLCJwZXJtaXNzaW9uOmNyZWF0ZTpyYXRlIiwicGVybWlzc2lvbjpkZWxldGU6ZmFjdG9yeSIsInBlcm1pc3Npb246Y3JlYXRlOmJhbmsiLCJwZXJtaXNzaW9uOmRlbGV0ZTpzYWxhcnljb21wb25lbnQiLCJwZXJtaXNzaW9uOnZpZXc6bWVtYmVybGluZXMiLCJwZXJtaXNzaW9uOnZpZXc6c2V0dGluZ3MiLCJwZXJtaXNzaW9uOmRlbGV0ZTptZW1iZXJsaW5lIiwidW1hX2F1dGhvcml6YXRpb24iLCJwZXJtaXNzaW9uOmNyZWF0ZTpiYW5rYnJhbmNoIiwicGVybWlzc2lvbjp2aWV3OnJhdGUiLCJwZXJtaXNzaW9uOnZpZXc6bWVtYmVyIiwicGVybWlzc2lvbjp2aWV3OmluY29tZXJlcG9ydHMiLCJwZXJtaXNzaW9uOnZpZXc6YWRkaXRpb24iLCJwZXJtaXNzaW9uOnZpZXc6cm9sZXMiLCJwZXJtaXNzaW9uOmNyZWF0ZTphY2NvdW50IiwicGVybWlzc2lvbjpjcmVhdGU6ZmFjdG9yeSIsInBlcm1pc3Npb246dXBkYXRlOmxpbmVtYXN0ZXIiLCJwZXJtaXNzaW9uOnZpZXc6ZGVkdWN0aW9uIiwicGVybWlzc2lvbjp2aWV3OmJhbmsiLCJwZXJtaXNzaW9uOnZpZXc6dXNlciIsInBlcm1pc3Npb246dXBkYXRlOmRlZHVjdGlvbiIsInBlcm1pc3Npb246ZGVsZXRlOmFkZGl0aW9uIiwicGVybWlzc2lvbjp1cGRhdGU6c2FsYXJ5Y29tcG9uZW50IiwicGVybWlzc2lvbjp1cGRhdGU6YmFuayIsInBlcm1pc3Npb246Y3JlYXRlOnVzZXIiLCJwZXJtaXNzaW9uOnVwZGF0ZTpncmVlbmxlYWYiLCJwZXJtaXNzaW9uOmRlbGV0ZTpncmVlbmxlYWYiLCJwZXJtaXNzaW9uOmRlbGV0ZTpiYW5rYnJhbmNoIiwicGVybWlzc2lvbjp2aWV3OmxpbmVtYXN0ZXJmb3JtIiwicGVybWlzc2lvbjpkZWxldGU6ZGVkdWN0aW9uIiwicGVybWlzc2lvbjp1cGRhdGU6bG9hbiIsInBlcm1pc3Npb246ZGVsZXRlOnJhdGUiLCJwZXJtaXNzaW9uOnVwZGF0ZTphZGRpdGlvbiIsInBlcm1pc3Npb246dmlldzpzYWxhcnljb21wb25lbnQiLCJwZXJtaXNzaW9uOnZpZXc6aW5jb21lIiwicGVybWlzc2lvbjpjcmVhdGU6ZGVkdWN0aW9uIiwib2ZmbGluZV9hY2Nlc3MiLCJwZXJtaXNzaW9uOnVwZGF0ZTpyYXRlIiwicGVybWlzc2lvbjpkZWxldGU6bG9hbiIsInBlcm1pc3Npb246dmlldzphY2NvdW50IiwicGVybWlzc2lvbjp1cGRhdGU6YmFua2JyYW5jaCIsInBlcm1pc3Npb246dXBkYXRlOmxpbmVtYXN0ZXJmb3JtIiwicGVybWlzc2lvbjpjcmVhdGU6bG9hbiIsInBlcm1pc3Npb246dXBkYXRlOm1lbWJlciIsInBlcm1pc3Npb246Y3JlYXRlOmdyZWVubGVhZiIsInBlcm1pc3Npb246dmlldzpiYW5rYnJhbmNoIiwicGVybWlzc2lvbjpjcmVhdGU6c2FsYXJ5Y29tcG9uZW50IiwicGVybWlzc2lvbjpjcmVhdGU6bGluZW1hc3RlcmZvcm0iLCJwZXJtaXNzaW9uOnZpZXc6bGluZW1hc3RlciIsInBlcm1pc3Npb246Y3JlYXRlOnRoaXJkcGFydHlncmVlbmxlYWYiLCJwZXJtaXNzaW9uOmRlbGV0ZTpiYW5rIiwicGVybWlzc2lvbjpjcmVhdGU6bWVtYmVybGluZSIsInBlcm1pc3Npb246dXBkYXRlOmZhY3RvcnkiLCJwZXJtaXNzaW9uOnZpZXc6cm9sZSIsInBlcm1pc3Npb246dXBkYXRlOm1lbWJlcmxpbmUiLCJwZXJtaXNzaW9uOmRlbGV0ZTpsaW5lbWFzdGVyIiwicGVybWlzc2lvbjp1cGRhdGU6YWNjb3VudCIsImRlZmF1bHQtcm9sZXMtZXJwIiwicGVybWlzc2lvbjp2aWV3OnJlcG9ydCJdfSwicmVzb3VyY2VfYWNjZXNzIjp7InJlYWxtLW1hbmFnZW1lbnQiOnsicm9sZXMiOlsidmlldy1yZWFsbSIsInZpZXctaWRlbnRpdHktcHJvdmlkZXJzIiwibWFuYWdlLWlkZW50aXR5LXByb3ZpZGVycyIsImltcGVyc29uYXRpb24iLCJyZWFsbS1hZG1pbiIsImNyZWF0ZS1jbGllbnQiLCJtYW5hZ2UtdXNlcnMiLCJxdWVyeS1yZWFsbXMiLCJ2aWV3LWF1dGhvcml6YXRpb24iLCJxdWVyeS1jbGllbnRzIiwicXVlcnktdXNlcnMiLCJtYW5hZ2UtZXZlbnRzIiwibWFuYWdlLXJlYWxtIiwidmlldy1ldmVudHMiLCJ2aWV3LXVzZXJzIiwidmlldy1jbGllbnRzIiwibWFuYWdlLWF1dGhvcml6YXRpb24iLCJtYW5hZ2UtY2xpZW50cyIsInF1ZXJ5LWdyb3VwcyJdfSwiYWNjb3VudCI6eyJyb2xlcyI6WyJtYW5hZ2UtYWNjb3VudCIsIm1hbmFnZS1hY2NvdW50LWxpbmtzIiwidmlldy1wcm9maWxlIl19fSwic2NvcGUiOiJlbWFpbCBwcm9maWxlIiwiZmFjdG9yeV9pZCI6MSwiZW1haWxfdmVyaWZpZWQiOmZhbHNlLCJuYW1lIjoiVGVhIGNvb3AiLCJwcmVmZXJyZWRfdXNlcm5hbWUiOiJ0ZWFjb29wQGNvZGVodWIubGsiLCJnaXZlbl9uYW1lIjoiVGVhIiwiZmFtaWx5X25hbWUiOiJjb29wIiwiZW1haWwiOiJ0ZWFjb29wQGNvZGVodWIubGsifQ.eGr5ey08mXWPAg-LJhEPm6vW4xVZhEen6e0XoHtV_kw5Zf3Misma5RlQ8qa2ADD6KfBRfiqoFzp8tNz4xJ0DIr4rDLddtIs5XYcMkm6J6MI_M6eZm5K6g7o6oSWi8aP6eKz4UaEnn0OSLVEZssYRT4jhiFAUItHoGqYE3y34eMXLwmmOBCUDX2Emm2UamfY4-9iLzAS4k98-H1sBm4LmpNHnV07quuj2UNCaXnNN83HC1gD99SBeI5cmG7q5TeSr5lrV_Z_YLJvgORqug58YL22o2XDi-aCMey-v-_c1DljK5qdwSmDQQxzfFD6FAUFneVIOrFUR3lqH5V0cPvrMoA"; // <-- replace this

function getAuthHeaders() {
    return {
        headers: {
            Authorization: `Bearer ${TEMP_TOKEN}`,
        },
    };
}

export async function getAllLines() {
    try {
        const response = await axios.get(API_URL, getAuthHeaders());
        //console.log("API Response:", response);
        if (Array.isArray(response.data)) {
            //console.log("Returning lines data:", response.data);
            return response.data;
        }
        throw new Error("Failed to fetch lines");
    } catch (error) {
        console.error("Error fetching lines:", error);
        throw error;
    }
}

export async function getLineById(id) {
    try {
        const response = await axios.get(`${API_URL}/${id}`, getAuthHeaders());
        //console.log("API Response:", response);

        if (response.status !== 200) {
            console.error(`Server returned ${response.status} for ID ${id}`);
            return null;
        }
        //console.log("Response Data:", response.data);

        if (response.success) {
            //console.log("Returning member data:", response.data.data);
            return response.data;
        }
        throw new Error("Line not found");
    } catch (error) {
        console.error(`Error fetching line ${id}:`, error);
        throw error;
    }
}
