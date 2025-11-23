import { useState } from "react";
import {
  FaUsers,
  FaCog,
  FaEnvelope,
  FaShieldAlt,
  FaSave,
} from "react-icons/fa";

export default function Settings() {
  const [settings, setSettings] = useState({
    siteName: "Admin Dashboard",
    emailNotifications: true,
    maintenanceMode: false,
    userRegistration: true,
    twoFactorAuth: false,
  });
  const handleToggleSetting = (setting: string) => {
    setSettings({ ...settings, [setting]: !settings[setting] });
  };
  return (
    <>
      <div className="text-black">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">Settings</h2>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-xl font-bold mb-4">General Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Site Name
              </label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) =>
                  setSettings({ ...settings, siteName: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4">System Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b">
              <div className="flex items-center">
                <FaEnvelope className="mr-3 text-gray-600" />
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-gray-500">
                    Receive email alerts for important events
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggleSetting("emailNotifications")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                  settings.emailNotifications ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.emailNotifications
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3 border-b">
              <div className="flex items-center">
                <FaCog className="mr-3 text-gray-600" />
                <div>
                  <p className="font-medium">Maintenance Mode</p>
                  <p className="text-sm text-gray-500">
                    Temporarily disable site access
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggleSetting("maintenanceMode")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                  settings.maintenanceMode ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.maintenanceMode ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3 border-b">
              <div className="flex items-center">
                <FaUsers className="mr-3 text-gray-600" />
                <div>
                  <p className="font-medium">User Registration</p>
                  <p className="text-sm text-gray-500">
                    Allow new users to register
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggleSetting("userRegistration")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                  settings.userRegistration ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.userRegistration
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center">
                <FaShieldAlt className="mr-3 text-gray-600" />
                <div>
                  <p className="font-medium">Two-Factor Authentication</p>
                  <p className="text-sm text-gray-500">
                    Require 2FA for all users
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggleSetting("twoFactorAuth")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                  settings.twoFactorAuth ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    settings.twoFactorAuth ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="mt-6">
            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition flex items-center">
              <FaSave className="mr-2" />
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
