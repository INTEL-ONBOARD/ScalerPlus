import { getAllSupervisors } from "../data/Supervisor";

class SupervisorService{
    async getAllSupervisors(){
        try {
            const supervisors = await getAllSupervisors();
            if(!Array.isArray(supervisors)) throw new Error("Data format error: Expected an array");
            return supervisors;
        } catch (error) {
            console.error("Error fetching supervisors:", error);
            return [];
        }
    }

    async getAllSupervisorsAlphebetic(){
        try {
            const supervisors = await this.getAllSupervisors();
            if(!Array.isArray(supervisors)) throw new Error("Data format error: Expected an array");
            return supervisors.slice().sort((a,b) => a.localeCompare(b));
        } catch (error) {
            console.error("Error fetching or sorting supervisors:", error);
            return [];
        }
    }
}

export default new SupervisorService();