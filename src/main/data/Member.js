let members = [
    { id: 1, name: "amal" },
    { id: 2, name: "kamal" },
    { id: 3, name: "bimal" },
];

export function getAllMembers() {
    return Promise.resolve(members);
}

export function getMemberById(id) {
    return Promise.resolve(members.find(member => member.id === id));
}

export function addMember(member) {
    members.push(member);
    return Promise.resolve(member);
}

export function updateMember(id, updatedMember) {
    let index = members.findIndex(member => member.id === id);
    if (index !== -1) {
        members[index] = { ...members[index], ...updatedMember };
        return Promise.resolve(members[index]);
    }
    return Promise.resolve(null);
}

export function deleteMember(id) {
    let index = members.findIndex(member => member.id === id);
    if (index !== -1) {
        let deletedMember = members.splice(index, 1)[0];
        return Promise.resolve(deletedMember);
    }
    return Promise.resolve(null);
}