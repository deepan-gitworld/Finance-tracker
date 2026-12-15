import React from 'react';
import { Sparkles, TrendingUp, AlertTriangle, CheckCircle2, Lightbulb, Cpu } from 'lucide-react';

const ICON_MAP = {
  warning: AlertTriangle,
  positive: CheckCircle2,
  tip: Lightbulb,
  info: TrendingUp,
};

const STYLE_MAP = {
  warning: 'bg-[#FF9500]/10 text-[#FF9500] border-[#FF9500]/20',
  positive: 'bg-[#34C759]/10 text-[#34C759] border-[#34C759]/20',
  tip: 'bg-[#AF52DE]/10 text-[#AF52DE] border-[#AF52DE]/20',
  info: 'bg-[#0071E3]/10 text-[#0071E3] border-[#0071E3]/20',
};

export default function AiInsightsPanel({
  headline,
  headlineSubtitle,
  insights = [],
  engine = { mode: 'Local Offline AI', apiCost: '$0.00' },
  compact = false,
}) {
  return (
    <div className="space-y-4">
      {/* Hero AI Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1D1D1F] via-[#252529] to-[#0F172A] dark:from-[#1C1C1E] dark:via-[#242428] dark:to-[#0A0A0C] text-white p-6 sm:p-8 border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.12)]">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#0071E3]/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-56 h-56 rounded-full bg-[#FF9500]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[12px] font-medium text-white/90">
              <Sparkles className="w-3.5 h-3.5 text-[#FF9500]" />
              <span>AI Financial Intelligence</span>
              <span className="text-white/40">•</span>
              <span className="text-[#34C759] font-semibold">NO API COST</span>
              <span className="text-white/40">•</span>
              <span className="text-white/75">Offline Ready</span>
            </div>

            <h2 className="text-[24px] sm:text-[30px] font-bold tracking-tight leading-tight">
              {headline || 'ANALYZING YOUR FINANCES...'}
            </h2>
            <p className="text-[14px] sm:text-[15px] text-white/75 leading-relaxed">
              {headlineSubtitle}
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-2.5 self-start md:self-center px-4 py-2.5 rounded-2xl bg-white/[0.08] border border-white/10 backdrop-blur-md">
            <Cpu className="w-4 h-4 text-[#5AC8FA]" />
            <div className="text-left">
              <div className="text-[11px] uppercase tracking-wider text-white/50 font-medium">
                Engine
              </div>
              <div className="text-[13px] font-semibold text-white">
                {engine.mode} ({engine.apiCost})
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Insight Cards Grid */}
      {insights.length > 0 && (
        <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'} gap-4`}>
          {insights.map((item) => {
            const Icon = ICON_MAP[item.type] || Sparkles;
            const badgeStyle = STYLE_MAP[item.type] || STYLE_MAP.info;

            return (
              <div
                key={item.id}
                className="apple-card rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.025)] flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badgeStyle}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.badge}
                  </span>
                  {item.metric && (
                    <span className="text-[15px] font-bold tabular-nums text-[#1D1D1F] dark:text-white">
                      {item.metric}
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="text-[15px] font-semibold text-[#1D1D1F] dark:text-white mb-1">
                    {item.title}
                  </h4>
                  <p className="text-[13px] text-[#86868B] leading-relaxed">{item.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
