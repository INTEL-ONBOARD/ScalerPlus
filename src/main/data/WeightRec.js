export class WeightRec {
    constructor({
        supervisor,
        line,
        memberId,
        memberName,
        bagCount,
        bagKg,
        boxCount,
        acceptedO,
        goldO,
        normalO,
        accepted,
        gold,
        normal,
        subTotal,
        water,
        mora,
        wet,
        rejected,
        timestamp
    }) {
        this.supervisor = supervisor || "";
        this.line = line || "";
        this.memberId = memberId || "";
        this.memberName = memberName || "";
        this.bagCount = bagCount || 0;
        this.bagKg = bagKg || 0,
        this.boxCount = boxCount || 0;
        this.acceptedO = acceptedO || 0;
        this.goldO = goldO || 0;
        this.normalO = normalO || 0;
        this.accepted = accepted || 0;
        this.gold = gold || 0;
        this.normal = normal || 0;
        this.subTotal = subTotal || 0;
        this.water = water || 0;
        this.mora = mora || 0;
        this.wet = wet || 0;
        this.rejected = rejected || 0;
        this.timestamp = timestamp || new Date().toISOString();
    }

    // Getters
    getSupervisor() { return this.supervisor; }
    getLine() { return this.line; }
    getMemberId() { return this.memberId; }
    getMemberName() { return this.memberName; }
    getBagCount() { return this.bagCount; }
    getBagKg() { return this.bagKg; }
    getBoxCount() { return this.boxCount; }
    getAcceptedO() { return this.acceptedO; }
    getGoldO() { return this.goldO; }
    getNormalO() { return this.normalO; }
    getAccepted() { return this.accepted; }
    getGold() { return this.gold; }
    getNormal() { return this.normal; }
    getSubTotal() { return this.subTotal; }
    getWater() { return this.water; }
    getMora() { return this.mora; }
    getWet() { return this.wet; }
    getRejected() { return this.rejected; }
    getTimestamp() { return this.timestamp; }

    // Setters
    setSupervisor(val) { this.supervisor = val; }
    setLine(val) { this.line = val; }
    setMemberId(val) { this.memberId = val; }
    setMemberName(val) { this.memberName = val; }
    setBagCount(val) { this.bagCount = val; }
    setBagKg(val) { this.bagKg = val; }
    setBoxCount(val) { this.boxCount = val; }
    setAcceptedO(val) { this.acceptedO = val; }
    setGoldO(val) { this.goldO = val; }
    setNormalO(val) { this.normalO = val; }
    setAccepted(val) { this.accepted = val; }
    setGold(val) { this.gold = val; }
    setNormal(val) { this.normal = val; }
    setSubTotal(val) { this.subTotal = val; }
    setWater(val) { this.water = val; }
    setMora(val) { this.mora = val; }
    setWet(val) { this.wet = val; }
    setRejected(val) { this.rejected = val; }
    setTimestamp(val) { this.timestamp = val; }
}

export default WeightRec;7
