import { getAllLines, getLineById, getLinesByBranch } from "../data/Line";

class LineService{
    async getAllLines(){
        try {
            const lines = await getAllLines();
            if(!Array.isArray(lines)) throw new Error("Data format error: Expected an array");
            return lines;
        } catch (error) {
            console.error("Error fetching lines:", error);
            return [];
        }
    }

    async getAgentById(id) {
            try {
                if(typeof id !== "number") throw new Error("Invalid ID type: Expected a number");
                const line = await getLineById(id);
                return line.agent || null;
            } catch (error) {
                console.error("Error fetching agent by ID:", error);
                return null;
            }
        }
}

export default new LineService();