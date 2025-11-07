import { getAllMembers, getMemberById } from "../data/Member";

class MemberService {
    async getAllMemberNAmes() {
        try {
            const members = await getAllMembers();
            if(!Array.isArray(members)) throw new Error("Data format error: Expected an array");
            
            const memberNames = members.map((member) => member.nameWithInitials);
            return memberNames;

        } catch (error) {
            console.error("Error fetching members", error);
            return null;
        }
    }

    async getMemberNameById(id) {
        try {
            if (typeof id !== "number") {
                throw new Error("Invalid ID type: Expected a number");
            }

            const member = await getMemberById(id);
            if (!member) return null;
            return member.nameWithInitials || null;
        } catch (error) {
            console.error("Error fetching member by ID:", error);
            return null;
        }
    }
}

export default new MemberService();
