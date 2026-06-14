import React, { useState, useEffect } from 'react';
import { Phone, CheckCircle, AlertTriangle, Send, ShieldAlert, Sparkles, HelpCircle, Key, Info } from 'lucide-react';

interface SMSAlertConfigProps {
  userPhone: string;
  onUpdatePhone: (phone: string) => void;
  smsEnabled: boolean;
  onUpdateSmsEnabled: (enabled: boolean) => void;
  smsThreshold: number;
  onUpdateSmsThreshold: (threshold: number) => void;
}

export default function SMSAlertConfig({
  userPhone,
  onUpdatePhone,
  smsEnabled,
  onUpdateSmsEnabled,
  smsThreshold,
  onUpdateSmsThreshold
}: SMSAlertConfigProps) {
  const [phoneNumberInput, setPhoneNumberInput] = useState(userPhone);
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; envState?: any } | null>(null);

  useEffect(() => {
    setPhoneNumberInput(userPhone);
  }, [userPhone]);

  const handleSavePhone = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePhone(phoneNumberInput.trim());
  };

  const handleSendTestSMS = async () => {
    if (!phoneNumberInput.trim()) {
      setTestResult({
        success: false,
        message: "Please enter your mobile phone number first."
      });
      return;
    }

    setTestSending(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/send-alert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phoneNumber: phoneNumberInput.trim(),
          isTest: true
        })
      });

      const data = await response.json();

      if (data.success) {
        setTestResult({
          success: true,
          message: "Verification SMS dispatched! Check your mobile phone in a few seconds."
        });
        // Save the phone number on successful dispatch
        onUpdatePhone(phoneNumberInput.trim());
      } else {
        setTestResult({
          success: false,
          message: data.message || "Failed to dispatch verification alert.",
          envState: data.envState
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `HTTP Connection Error: ${err.message || 'Server not reachable.'}`
      });
    } finally {
      setTestSending(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-105 dark:border-slate-800 shadow-sm overflow-hidden" id="sms-alert-config-card">
      <div className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50/50 dark:from-slate-850 dark:to-indigo-950/10 border-b border-slate-150 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 tracking-wider uppercase mb-1">
          <Phone className="w-3.5 h-3.5" />
          <span>Compliance Alerts</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Real-Time SMS Bunk Alerts</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Get notified immediately via SMS text if an upcoming skip/absence is predicted to drop your attendance below the 75% limit.
        </p>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-6 space-y-5">
            {/* Setting Title & Switch Toggles */}
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-100 dark:border-slate-800/80">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">Enable Automated Alerts</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal block">
                  Triggers an automatic forecast update and text message warning when marking an absence.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSmsEnabled(!smsEnabled)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  smsEnabled ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-750'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    smsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Threshold Slider Selector */}
            <div className="space-y-2 p-4 bg-slate-55/40 dark:bg-slate-850/60 rounded-xl border border-slate-100 dark:border-slate-800/60">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-750 dark:text-slate-350">Alert Activation Limit</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400 font-mono">{smsThreshold}% Attendance</span>
              </div>
              <input
                type="range"
                min="50"
                max="90"
                step="5"
                value={smsThreshold}
                onChange={(e) => onUpdateSmsThreshold(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 dark:accent-indigo-400"
              />
              <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500">
                <span>50% (Loose)</span>
                <span>75% (Standard)</span>
                <span>90% (Strict)</span>
              </div>
            </div>

            {/* Phone Number Entry Form */}
            <form onSubmit={handleSavePhone} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-650 dark:text-slate-400">Target Phone Number</label>
                <div className="flex gap-2">
                  <div className="relative flex-grow">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 dark:text-slate-500 text-xs font-bold font-mono">
                      +
                    </span>
                    <input
                      type="tel"
                      placeholder="e.g. 15550199 or 919876543210 (include country code, omit +)"
                      value={phoneNumberInput}
                      onChange={(e) => setPhoneNumberInput(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 pl-7 pr-4 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-800 dark:text-slate-150 focus:outline-none placeholder-slate-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 border border-slate-700 hover:border-slate-800 dark:bg-slate-150 dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl transition-colors cursor-interactive whitespace-nowrap shrink-0"
                  >
                    Save Number
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">
                  Provide international format, without the '+' layout prefix (digits only). Example: 14155552671
                </p>
              </div>

              {/* Verify Test SMS Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSendTestSMS}
                  disabled={testSending || !phoneNumberInput.trim()}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-600/10 cursor-interactive"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{testSending ? "Sending Alert Check..." : "Send Verification Connection SMS"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Status Panel, Connection Guide */}
          <div className="md:col-span-6 space-y-4 flex flex-col justify-between">
            <div className="p-4 bg-slate-50 dark:bg-slate-850/60 rounded-xl border border-slate-100 dark:border-slate-800/80 space-y-4">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase tracking-wide">
                <ShieldAlert className="w-4 h-4 text-indigo-500" />
                <span>Twilio Router Config Status</span>
              </h4>

              {/* Status message */}
              {testResult ? (
                <div className={`p-4 rounded-xl border text-xs leading-relaxed space-y-2 ${
                  testResult.success
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/40'
                    : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-955/20 dark:text-rose-400 dark:border-rose-900/40'
                }`}>
                  <div className="font-bold flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${testResult.success ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <span>{testResult.success ? 'Connection Validated' : 'Setup Steps Needed'}</span>
                  </div>
                  <p>{testResult.message}</p>
                </div>
              ) : (
                <div className="p-4 rounded-xl border bg-indigo-50/40 text-indigo-850 border-indigo-150/40 dark:bg-indigo-950/10 dark:text-indigo-400 dark:border-indigo-900/30 text-xs">
                  <p className="font-medium flex items-center gap-2">
                    <Info className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Provide your phone credentials above and dispatch a test to query environment variables automatically.</span>
                  </p>
                </div>
              )}

              {/* Guide checklist with credentials status */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">
                  System API Keys Verification checklist
                </span>

                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between items-center bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    <span className="font-medium text-slate-500">TWILIO_ACCOUNT_SID</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      testResult?.envState?.TWILIO_ACCOUNT_SID === 'CONNECTED'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                    }`}>
                      {testResult?.envState?.TWILIO_ACCOUNT_SID || 'UNQUERY_YET'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    <span className="font-medium text-slate-500">TWILIO_AUTH_TOKEN</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      testResult?.envState?.TWILIO_AUTH_TOKEN === 'CONNECTED'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                    }`}>
                      {testResult?.envState?.TWILIO_AUTH_TOKEN || 'UNQUERY_YET'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    <span className="font-medium text-slate-500">TWILIO_PHONE_NUMBER</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      testResult?.envState?.TWILIO_PHONE_NUMBER === 'CONNECTED'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                    }`}>
                      {testResult?.envState?.TWILIO_PHONE_NUMBER || 'UNQUERY_YET'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Instruction Panel */}
            <div className="bg-yellow-500/5 dark:bg-yellow-950/10 border border-yellow-200/50 dark:border-yellow-905/30 rounded-xl p-4 flex items-start gap-3">
              <Key className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed text-amber-850 dark:text-amber-400">
                <p className="font-bold mb-0.5">Integration Step:</p>
                <p>
                  To receive actual SMS messages, register a free sandbox account on Twilio and add your Twilio SID, Auth Token, and phone number parameters under the **Settings/Environment secrets** workspace menu.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
