let supervisors = [
    "boralu",
    "gale",
    "vimala",
    "doti",
];

export function getAllSupervisors() {
    return Promise.resolve(supervisors);
}

export function addSupervisor(supervisor) {
    supervisors.push(supervisor);
    return Promise.resolve(supervisor);
}

export function deleteSupervisor(supervisor) {
    let index = supervisors.indexOf(supervisor);
    if (index !== -1) {
        supervisors.splice(index, 1);
        return Promise.resolve(supervisor);
    }
    return Promise.resolve(null);
}