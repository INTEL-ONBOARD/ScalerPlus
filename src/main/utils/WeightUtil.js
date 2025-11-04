const num = v => parseInt(v) || 0;

const handleAcceptedOrGoldChange = (weights, field) => {
    let accepted = num(weights.accepted);
    let gold = num(weights.gold);
    let goldO = num(weights.goldO);

    if (goldO === 0) {
        goldO = gold;
        weights.goldO = gold.toString();
    }

    const newNormal = Math.max(0, accepted - gold);

    return {
        ...weights,
        normal: newNormal.toString(),
        water: "",
        mora: "",
        wet: "",
        rejected: ""
    };
};

const handleSubfieldChange = (weights) => {
    let accepted = num(weights.accepted);
    let gold = num(weights.gold);
    let goldO = num(weights.goldO);
    let subTotal = num(weights.water) + num(weights.mora) + num(weights.wet) + num(weights.rejected);

    if (subTotal > accepted) return weights;

    let newNormal = accepted - gold - subTotal;
    let overflow = 0;

    if (newNormal < 0) {
        // ➕ Added more → consume gold
        overflow = Math.abs(newNormal);
        newNormal = 0;
        gold = Math.max(0, gold - overflow);
    } else {
        // ➖ Removed some → restore gold first
        const remaining = accepted - subTotal;
        const goldUsed = goldO - gold;

        if (goldUsed > 0) {
            const restoreToGold = Math.min(goldUsed, remaining);
            gold += restoreToGold;
            newNormal = accepted - gold - subTotal;
        } else {
            newNormal = accepted - gold - subTotal;
        }
    }

    // Clamp and ensure consistency
    if (newNormal < 0) newNormal = 0;
    if (gold < 0) gold = 0;

    const total = subTotal + gold + newNormal;
    if (total > accepted) {
        const diff = total - accepted;
        if (newNormal >= diff) newNormal -= diff;
        else gold = Math.max(0, gold - diff);
    }

    return {
        ...weights,
        subTotal: subTotal.toString(),
        normal: newNormal.toString(),
        gold: gold.toString(),
    };
};
export { num, handleAcceptedOrGoldChange, handleSubfieldChange };