import axios from "axios";

const BACKEND_URL = "http://localhost:5000/api/localmembers";

class MemberService {
    async getAllMemberNAmes() {
        try {
            const response = await axios.get(BACKEND_URL);
            const members = response.data.data || [];
            //console.log("Fetched members:", members);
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

            const response = await axios.get(`${BACKEND_URL}/${id}`);
            if (!response) return null;
            const member = response.data.data;
            //console.log("Fetched member:", member);
            return member.nameWithInitials || null;
        } catch (error) {
            console.error("Error fetching member by ID:", error);
            return null;
        }
    }
}

export default new MemberService();
