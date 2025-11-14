import React, { useState, useContext } from "react";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
import SettingsSidebar from "../components/SettingsSideBar";
import GeneralSettings from "../components/GeneralSettings";
import ApplicationSettings from "../components/ApplicationSettings";
import SessionContext from "../contexts/UserContext";

export default function Settings() {
    const { user } = useContext(SessionContext);
    const [activeSection, setActiveSection] = useState("general");

    const renderSection = () => {
        switch (activeSection) {
            case "general":
                return <GeneralSettings />;
            case "application":
            default:
                return <ApplicationSettings />;
        }
    };

    return (
        <div className="w-full h-screen bg-white flex flex-col">
            <ExitHeader />
            <Header />
            <div className="flex flex-grow overflow-hidden px-16">
                <SettingsSidebar
                    activeSection={activeSection}
                    onSelect={setActiveSection}
                />
                <div className="w-px bg-gray-300 my-10"></div>
                <div className="flex-grow p-6 overflow-y-auto">
                    {renderSection()}
                </div>
            </div>
        </div>
    );
}
