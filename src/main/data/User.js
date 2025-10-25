let users = [
    { id: 1, name: "admin", email: "admin@gmail.com", password: "1234" },
    { id: 2, name: "user1", email: "user1@gmail.com", password: "1234" },
    { id: 3, name: "user2", email: "user2@gmail.com", password: "1234" },
];

export function getAllUsers() {
    return Promise.resolve(users);
}

export function getUserById(id) {
    return Promise.resolve(users.find(user => user.id === id));
}

export function getUserByEmail(email) {
    return Promise.resolve(users.find(user => user.email === email));
}

export function addUser(user) {
    users.push(user);
    return Promise.resolve(user);
}

export function updateUser(id, updatedUser) {
    let index = users.findIndex(user => user.id === id);
    if (index !== -1) {
        users[index] = { ...users[index], ...updatedUser };
        return Promise.resolve(users[index]);
    }
    return Promise.resolve(null);
}

export function deleteUser(id) {
    let index = users.findIndex(user => user.id === id);
    if (index !== -1) {
        let deletedUser = users.splice(index, 1)[0];
        return Promise.resolve(deletedUser);
    }
    return Promise.resolve(null);
}