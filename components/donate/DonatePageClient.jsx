'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { captureEvent } from '@/analytics/posthog';
import { EVENTS } from '@/analytics/events';
import { ORG_TAX_STATUS_LINE, NJ_SOLICITATION_DISCLOSURE } from '@/lib/org';
import { FIVE_LOAVES_SLUG, fiveLoaves } from '@/data/fiveLoavesCampaign';
import { FORMULA_SLUG, formula } from '@/data/formulaSupplementCampaign';

// Campaigns with a named banner on the donate page. Unknown slugs are still
// passed through to Stripe metadata; they just don't get a banner.
const CAMPAIGN_BANNERS = {
  [FIVE_LOAVES_SLUG]: { title: fiveLoaves.title, note: fiveLoaves.gift.giftUse },
  [FORMULA_SLUG]: { title: formula.title, note: formula.gift.giftUse },
};

const presetAmounts = [2500, 5000, 10000, 25000]; // $25, $50, $100, $250

export default function DonatePage({ showDisclosurePlaceholder = false }) {
  const [frequency, setFrequency] = useState('one_time');
  const [selectedAmount, setSelectedAmount] = useState(5000); // Default $50
  const [customAmount, setCustomAmount] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [campaign, setCampaign] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    captureEvent(EVENTS.DONATION_PAGE_VIEWED, {
      source: params.get('source') || 'direct',
      referrer: document.referrer || '',
    });

    const campaignParam = params.get('campaign');
    if (campaignParam && /^[a-z0-9-]{1,100}$/.test(campaignParam)) {
      setCampaign(campaignParam);
    }

    if (params.get('interval') === 'month') {
      setFrequency('month');
    }

    const amountParam = parseInt(params.get('amount'), 10);
    if (!isNaN(amountParam) && amountParam > 0) {
      if (presetAmounts.includes(amountParam)) {
        setSelectedAmount(amountParam);
        setIsCustom(false);
      } else {
        setIsCustom(true);
        setSelectedAmount(null);
        setCustomAmount(String(amountParam / 100));
      }
    }
  }, []);

  const handleAmountClick = (amount) => {
    setSelectedAmount(amount);
    setIsCustom(false);
    setCustomAmount('');
    setError(null);
  };

  const handleCustomClick = () => {
    setIsCustom(true);
    setSelectedAmount(null);
    setError(null);
  };

  const handleCustomAmountChange = (e) => {
    const value = e.target.value.replace(/[^0-9.]/g, '');
    setCustomAmount(value);
    setError(null);
  };

  const handleDonate = async () => {
    setError(null);

    // Determine final amount
    let finalAmount;
    if (isCustom) {
      const customAmountInDollars = parseFloat(customAmount);
      if (isNaN(customAmountInDollars) || customAmountInDollars < 1) {
        setError('Please enter an amount of at least $1.00');
        return;
      }
      finalAmount = Math.round(customAmountInDollars * 100);
    } else if (selectedAmount) {
      finalAmount = selectedAmount;
    } else {
      setError('Please select an amount');
      return;
    }

    setIsLoading(true);

    captureEvent(EVENTS.DONOR_STARTED_CHECKOUT, {
      tier: isCustom ? 'custom' : `preset_${finalAmount / 100}`,
      amount: finalAmount / 100,
      frequency: frequency === 'month' ? 'monthly' : 'one_time',
    });

    try {
      const response = await fetch('/api/donations/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: finalAmount,
          currency: 'usd',
          interval: frequency,
          source: 'donate_page',
          ...(campaign ? { campaign } : {}),
        }),
      });

      const result = await response.json();

      if (!result.ok) {
        throw new Error(result.error || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      window.location.href = result.data.checkoutUrl;
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  // Formula gifts have their own banner, so the Full Spoons copy stays off that view.
  const isFormula = campaign === FORMULA_SLUG;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-orange-50">
      <div className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              {isFormula ? formula.title : 'Help Us Launch Full Spoons'}
            </h1>
            {!isFormula && (
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                We&rsquo;re raising funds to start Full Spoons, our weekend meal
                program for children in Essex County. We haven&rsquo;t started serving
                meals yet. We&rsquo;re holding donations until we reach 75% of our
                campaign goal, and then the pilot begins.
              </p>
            )}
          </div>

          {campaign && CAMPAIGN_BANNERS[campaign] && (
            <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 px-6 py-4 text-center">
              <p className="font-semibold text-green-900">
                Your gift supports {CAMPAIGN_BANNERS[campaign].title}
              </p>
              <p className="mt-1 text-sm text-green-800">{CAMPAIGN_BANNERS[campaign].note}</p>
            </div>
          )}

          {/* Donation Card */}
          <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
            {/* Interval Toggle */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={() => setFrequency('one_time')}
                className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all ${
                  frequency === 'one_time'
                    ? 'bg-green-600 text-white shadow-lg scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                One-Time
              </button>
              <button
                onClick={() => setFrequency('month')}
                className={`flex-1 py-4 px-6 rounded-xl font-semibold transition-all ${
                  frequency === 'month'
                    ? 'bg-orange-500 text-white shadow-lg scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Monthly
              </button>
            </div>

            {frequency === 'month' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4 mb-6"
              >
                <p className="text-sm text-orange-800 font-medium">
                  🌟 Monthly donations provide consistent support and help us plan ahead
                  to serve more families!
                </p>
              </motion.div>
            )}

            {/* Amount Selection */}
            <div className="mb-8">
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                Select Amount
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                {presetAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => handleAmountClick(amount)}
                    className={`py-6 px-4 rounded-xl font-bold text-2xl transition-all ${
                      selectedAmount === amount && !isCustom
                        ? 'bg-green-600 text-white shadow-lg scale-105 ring-4 ring-green-200'
                        : 'bg-gray-50 text-gray-900 hover:bg-gray-100 border-2 border-gray-200'
                    }`}
                  >
                    ${amount / 100}
                  </button>
                ))}
              </div>

              {/* Custom Amount */}
              <button
                onClick={handleCustomClick}
                className={`w-full py-4 px-6 rounded-xl font-semibold transition-all mb-4 ${
                  isCustom
                    ? 'bg-green-600 text-white shadow-lg ring-4 ring-green-200'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-2 border-gray-200'
                }`}
              >
                Custom Amount
              </button>

              {isCustom && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative"
                >
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-600">
                    $
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Enter amount"
                    value={customAmount}
                    onChange={handleCustomAmountChange}
                    className="w-full py-4 pl-12 pr-6 text-2xl font-bold border-2 border-green-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-green-200"
                    autoFocus
                  />
                </motion.div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6"
              >
                <p className="text-red-800 font-medium">{error}</p>
              </motion.div>
            )}

            {/* Donate Button */}
            <button
              onClick={handleDonate}
              disabled={isLoading}
              className={`w-full py-6 rounded-xl font-bold text-xl transition-all ${
                isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-xl hover:shadow-2xl hover:scale-105'
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-3">
                  <svg
                    className="animate-spin h-6 w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                `Donate ${
                  isCustom && customAmount
                    ? `$${customAmount}`
                    : selectedAmount
                    ? `$${selectedAmount / 100}`
                    : ''
                }${frequency === 'month' ? '/month' : ''}`
              )}
            </button>

            {/* Security Badge */}
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              <span>Secure payment powered by Stripe</span>
            </div>

            {/* DAF giving pathway */}
            <div className="mt-6 pt-6 border-t border-gray-200 text-center">
              <p className="text-gray-700">
                Have a donor-advised fund?{' '}
                <a
                  href="/daf-giving"
                  className="font-semibold text-green-700 underline hover:text-green-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                >
                  Give through your DAF
                </a>
              </p>
            </div>
          </div>

          {/* Impact Section */}
          {!isFormula && <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-12 grid md:grid-cols-3 gap-6"
          >
            <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
              <div className="text-4xl font-bold text-green-600 mb-2">$25</div>
              <p className="text-gray-600">Will cover 5 meal-equivalents for a child</p>
            </div>
            <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
              <div className="text-4xl font-bold text-orange-500 mb-2">$50</div>
              <p className="text-gray-600">Will cover the food in one child&rsquo;s weekend kit</p>
            </div>
            <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
              <div className="text-4xl font-bold text-green-600 mb-2">$100</div>
              <p className="text-gray-600">Will cover the food in two weekend kits</p>
            </div>
          </motion.div>}

          {/* Tax-deductibility + NJ disclosure */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-8 text-center text-sm text-gray-500"
          >
            <p>{ORG_TAX_STATUS_LINE}</p>

            {/* NJ charitable solicitation disclosure — exact wording lives in lib/org.ts */}
            {NJ_SOLICITATION_DISCLOSURE ? (
              <p className="mt-3 text-xs text-gray-500">{NJ_SOLICITATION_DISCLOSURE}</p>
            ) : showDisclosurePlaceholder ? (
              <p
                className="mt-3 mx-auto max-w-xl rounded-lg border-2 border-dashed border-amber-400 bg-amber-50 p-3 text-xs font-semibold text-amber-800"
                data-placeholder="nj-solicitation-disclosure"
              >
                [PLACEHOLDER: NJ charitable solicitation disclosure. Paste the exact
                wording from the NJ registration approval notice into
                NJ_SOLICITATION_DISCLOSURE in lib/org.ts. This box is shown on
                preview builds only.]
              </p>
            ) : null}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
