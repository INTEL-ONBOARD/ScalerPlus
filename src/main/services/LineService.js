import axios from "axios";


const BACKEND_URL = "http://localhost:5000/api/locallines";

class LineService {
    async getAllLines() {
        try {
            const response = await axios.get(BACKEND_URL);
            const lines = response.data.data || [];
            //console.log("Fetched lines:", response);
            if(!Array.isArray(lines)) throw new Error("Data format error: Expected an array");
            
            return lines;

        } catch (error) {
            console.error("Error fetching lines", error);
            return null;
        }
    }

    async getLIneById(id) {
        try {
            if (typeof id !== "number") {
                throw new Error("Invalid ID type: Expected a number");
            }

            const response = await axios.get(`${BACKEND_URL}/${id}`);
            if (!response) return null;
            const line = response.data.data;
            return line;
        } catch (error) {
            console.error("Error fetching line by ID:", error);
            return null;
        }
    }
}

export default new LineService();
