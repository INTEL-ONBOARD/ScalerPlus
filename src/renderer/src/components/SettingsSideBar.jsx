import React from "react";
import settingsIcon from "../assets/settings_icon.png";

export default function SettingsSidebar({ activeSection, onSelect }) {
    const menuItems = [
        { id: "general", label: "General Settings" },
        { id: "application", label: "Application Settings" },
    ];

    return (
        <div className="w-1/3 py-16 px-6">
            <ul className="space-y-3">
                {menuItems.map((item) => (
                    <li
                        key={item.id}
                        onClick={() => onSelect(item.id)}
                        className={`flex items-center gap-2 p-3 cursor-pointer text-2xl transition border-b ${activeSection === item.id
                            ? "font-semibold border-black"
                            : "text-gray-500  font-semibold"
                            }`}
                    >
                        <img
                            src={settingsIcon}
                            alt="Settings"
                            className="w-8 h-8"
                        />
                        {item.label}
                        {activeSection === item.id && (
                            <span className="ml-auto text-2xl">›</span>
                        )}
                        <hr className="border-t border-gray-300 my-3" />
                    </li>
                ))}
            </ul>
        </div>
    );
}
