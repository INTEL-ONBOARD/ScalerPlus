import React, { useState } from "react";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
import SettingsSidebar from "../components/SettingsSideBar";
import ApplicationSettings from "../components/ApplicationSettings";
import TransactionView from "../components/TransactionView"; 
import LineSummary from "../components/LineSummary";         

export default function Settings() {
    const [activeSection, setActiveSection] = useState("application");

    const renderSection = () => {
        switch (activeSection) {
            case "application":
                return <ApplicationSettings />;
            case "transaction":
                return <TransactionView />; 
            case "line":
                return <LineSummary />;    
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