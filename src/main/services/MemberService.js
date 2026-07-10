import axios from "axios";

const BACKEND_URL = "http://localhost:5000/api/members";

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
            if (typeof id !== "number" && typeof id !== "string") {
                throw new Error("Invalid ID type: Expected a number or string");
            }

            const response = await axios.get(`${BACKEND_URL}/${id}`);
            if (!response || !response.data?.success) return null;
            const member = response.data.data;
            return member?.nameWithInitials || member?.CustomNameWithInitials || member?.Name || null;
        } catch (error) {
            console.error("Error fetching member by ID:", error.message || error);
            return null;
        }
    }
}

export default new MemberService();
