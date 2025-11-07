import { getAllLines, getLineById} from "../data/Line";

class LineService {
    async getAllLines() {
        try {
            const lines = await getAllLines();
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

            const line = await getLineById(id);
            if (!line) return null;
            return line;
        } catch (error) {
            console.error("Error fetching line by ID:", error);
            return null;
        }
    }
}

export default new LineService();
