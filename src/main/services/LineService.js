import { getAllLines, getLinesByBranch } from "../data/Line";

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
}

export default new LineService();