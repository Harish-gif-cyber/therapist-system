import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { Sparkles, Check, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function UpgradeModal({ isOpen, onClose, featureName = 'This feature', reason }) {
  const { switchTier, entitlements } = useAuth();
  const [loadingTier, setLoadingTier] = React.useState(null);

  const handleUpgrade = async (targetTier) => {
    try {
      setLoadingTier(targetTier);
      await switchTier(targetTier);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTier(null);
    }
  };

  const currentTier = entitlements?.tier || 'Starter';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Unlock Professional Practice" maxWidth="max-w-2xl">
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-teal-50 to-emerald-50 p-4 rounded-xl border border-teal-100 flex items-start space-x-3">
          <div className="p-2 bg-teal-600 text-white rounded-lg">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-teal-900 text-sm">Tier-Gated Feature</h4>
            <p className="text-xs text-teal-700 mt-0.5">
              {reason || `${featureName} requires an upgrade to your subscription plan.`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pro Tier Card */}
          <div className={`p-5 rounded-2xl border-2 transition-all ${
            currentTier === 'Pro' ? 'border-teal-500 bg-teal-50/20' : 'border-slate-200 hover:border-teal-400'
          }`}>
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-bold tracking-wide uppercase px-2.5 py-1 bg-teal-100 text-teal-800 rounded-full">
                  Recommended
                </span>
                <h3 className="font-bold text-lg text-slate-800 mt-2">Professional</h3>
                <p className="text-xs text-slate-500">For high-volume independent therapists</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-extrabold text-slate-900">₹1,499</span>
                <span className="text-xs text-slate-500">/mo</span>
              </div>
            </div>

            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-teal-600 flex-shrink-0" />
                <span><strong>Up to 30 Active Clients</strong> (vs 5 on Starter)</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-teal-600 flex-shrink-0" />
                <span><strong>SOAP & DAP Structured Notes</strong></span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-teal-600 flex-shrink-0" />
                <span><strong>Advanced Practice Analytics</strong> (cohort & no-show)</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-teal-600 flex-shrink-0" />
                <span>Automated WhatsApp & Email Reminders</span>
              </li>
            </ul>

            <Button
              className="w-full mt-5"
              variant={currentTier === 'Pro' ? 'outline' : 'primary'}
              disabled={currentTier === 'Pro'}
              loading={loadingTier === 'Pro'}
              onClick={() => handleUpgrade('Pro')}
            >
              {currentTier === 'Pro' ? 'Current Plan' : 'Upgrade to Pro'}
            </Button>
          </div>

          {/* Practice Tier Card */}
          <div className={`p-5 rounded-2xl border-2 transition-all ${
            currentTier === 'Practice' ? 'border-indigo-500 bg-indigo-50/20' : 'border-slate-200 hover:border-indigo-400'
          }`}>
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-bold tracking-wide uppercase px-2.5 py-1 bg-indigo-100 text-indigo-800 rounded-full">
                  Group / Clinic
                </span>
                <h3 className="font-bold text-lg text-slate-800 mt-2">Practice</h3>
                <p className="text-xs text-slate-500">Uncapped growth for group practices</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-extrabold text-slate-900">₹3,499</span>
                <span className="text-xs text-slate-500">/mo</span>
              </div>
            </div>

            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <span><strong>Unlimited Active Clients</strong></span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <span>Unlimited Multi-Session Packages</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <span>Lifetime Aggregation & Audit Trail</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <span>Custom Domain & Priority Support</span>
              </li>
            </ul>

            <Button
              className="w-full mt-5 bg-indigo-600 hover:bg-indigo-700 text-white"
              disabled={currentTier === 'Practice'}
              loading={loadingTier === 'Practice'}
              onClick={() => handleUpgrade('Practice')}
            >
              {currentTier === 'Practice' ? 'Current Plan' : 'Upgrade to Practice'}
            </Button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400">
          All tier features are configuration-driven via the centralized Entitlement Service. Changes reflect immediately.
        </p>
      </div>
    </Modal>
  );
}
