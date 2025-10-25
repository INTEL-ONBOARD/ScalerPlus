import { getUserByEmail } from "../data/User";

class UserService{
    async login(email, password){
        const user = await getUserByEmail(email);

        if(user && user.password === password){
            localStorage.setItem("loggedInUser", JSON.stringify(user));
            return {success: true, user};
        }
        return {success: false, message: "Invalid email or password"};
    }

    logout(){
        localStorage.removeItem("loggedInUser");
    }

    isLoggedIn(){
        return localStorage.getItem("loggedInUser") !== null;
    }

    getLoggedInUser(){
        const user = localStorage.getItem("loggedInUser");
        return user ? JSON.parse(user) : null;
    }
}

export default new UserService();