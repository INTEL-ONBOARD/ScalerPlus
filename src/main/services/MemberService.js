import { getMemberById } from "../data/Member";

class MemberService {
    async getMemberNameById(id) {
        try {
            if(typeof id !== "number") throw new Error("Invalid ID type: Expected a number");
            const member = await getMemberById(id);
            return member || null;
        } catch (error) {
            console.error("Error fetching member by ID:", error);
            return null;
        }
    }
}

export default new MemberService();