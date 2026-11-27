import React from 'react';
import { Terminal } from 'lucide-react';

interface TclCodeBlockProps {
  filename?: string;
  language?: 'tcl' | 'sdc';
  lines: string[];
  compact?: boolean;
}

const TCL_COMMANDS = new Set([
  'read_mmmc',
  'read_physical',
  'read_hdl',
  'read_sdc',
  'read_def',
  'elaborate',
  'uniquify',
  'init_design',
  'check_design',
  'check_timing_intent',
  'set_db',
  'set_dont_use',
  'get_db',
  'get_lib_cells',
  'get_ports',
  'get_clocks',
  'group_path',
  'set_path_group_options',
  'syn_generic',
  'syn_map',
  'syn_opt',
  'write_hdl',
  'write_db',
  'report_timing',
  'report_qor',
  'create_clock',
  'set_driving_cell',
  'set_load',
  'set_input_delay',
  'set_output_delay',
  'set_clock_uncertainty',
  'set_max_delay',
  'set_max_transition',
  'set_max_fanout',
  'set_timing_derate',
  'set_disable_timing',
  'set_interactive_constraint_modes',
  'set_multicycle_path',
  'remove_from_collection',
  'current_design',
  'set',
  'foreach_in_collection',
  'lappend',
  'if',
  'all_registers',
  'all_inputs',
  'all_outputs',
  'list',
  'source',
]);

function renderHighlightedLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith('#')) {
    return <span className="text-[#64748B] italic">{line}</span>;
  }

  // Tokenize preserving whitespace
  const tokens = line.split(/(\s+|\[|\]|\{|\})/);
  let seenCommand = false;

  return tokens.map((tok, idx) => {
    if (!tok) return null;
    if (/^\s+$/.test(tok)) return <span key={idx}>{tok}</span>;
    if (tok === '[' || tok === ']' || tok === '{' || tok === '}') {
      return (
        <span key={idx} className="text-[#94A3B8]">
          {tok}
        </span>
      );
    }

    if (!seenCommand && TCL_COMMANDS.has(tok)) {
      seenCommand = true;
      const isHighlightCmd =
        tok === 'syn_generic' ||
        tok === 'syn_map' ||
        tok === 'syn_opt' ||
        tok === 'read_def' ||
        tok === 'set_path_group_options' ||
        tok === 'create_clock' ||
        tok === 'set_clock_uncertainty' ||
        tok === 'set_timing_derate' ||
        tok === 'set_disable_timing' ||
        tok === 'set_multicycle_path';
      return (
        <span
          key={idx}
          className={isHighlightCmd ? 'text-[#22D3EE] font-semibold' : 'text-[#38BDF8] font-medium'}
        >
          {tok}
        </span>
      );
    }

    if (TCL_COMMANDS.has(tok)) {
      return (
        <span key={idx} className="text-[#38BDF8]">
          {tok}
        </span>
      );
    }

    if (tok.startsWith('-')) {
      return (
        <span key={idx} className="text-[#F59E0B]">
          {tok}
        </span>
      );
    }

    if (tok.startsWith('$') || tok.startsWith('.')) {
      return (
        <span key={idx} className="text-emerald-400">
          {tok}
        </span>
      );
    }

    if (/^\d+(\.\d+)?$/.test(tok)) {
      return (
        <span key={idx} className="text-purple-300">
          {tok}
        </span>
      );
    }

    if (tok.includes('*') || tok === 'extreme' || tok === 'high' || tok === 'true' || tok === 'false' || tok === 'both' || tok === 'ocv' || tok === 'func') {
      return (
        <span key={idx} className="text-emerald-300">
          {tok}
        </span>
      );
    }

    return (
      <span key={idx} className="text-[#E2E8F0]">
        {tok}
      </span>
    );
  });
}

export const TclCodeBlock: React.FC<TclCodeBlockProps> = ({
  filename = 'phy_syn.tcl',
  language = 'tcl',
  lines,
  compact = false,
}) => {
  const displayLines = compact ? lines.slice(0, 14) : lines;
  const badgeLabel = language === 'sdc' ? 'Cadence Genus · SDC' : 'Cadence Genus · Tcl';

  return (
    <div
      className={`w-full h-full flex flex-col bg-[#060D1A] text-left font-mono overflow-hidden ${
        compact ? 'select-none' : 'border border-[#334155] rounded-[4px] shadow-xl'
      }`}
    >
      {/* Terminal Header Bar */}
      <div
        className={`flex items-center justify-between border-b border-[#1E293B] bg-[#0B1526] shrink-0 ${
          compact ? 'px-3 pt-8 pb-1.5 text-[10px]' : 'px-4 py-2.5 text-xs'
        }`}
      >
        <div className="flex items-center gap-2 text-[#22D3EE]">
          <Terminal className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          <span className="font-semibold text-[#F8FAFC]">{filename}</span>
        </div>
        <span className="text-[#94A3B8] text-[10px] uppercase tracking-wider">
          {badgeLabel}
        </span>
      </div>

      {/* Syntax-Highlighted Code Body */}
      <div
        className={`flex-1 overflow-auto ${
          compact ? 'px-2.5 py-2 text-[10px] leading-[1.45]' : 'p-4 sm:p-5 text-xs sm:text-[13px] leading-relaxed'
        }`}
      >
        <table className="w-full border-collapse">
          <tbody>
            {displayLines.map((line, i) => (
              <tr key={i} className="hover:bg-[#0F1E36]/60">
                <td
                  className={`select-none text-right text-[#475569] align-top pr-3 ${
                    compact ? 'w-5 text-[9px]' : 'w-8 text-[11px]'
                  }`}
                >
                  {i + 1}
                </td>
                <td className="whitespace-pre font-mono">{renderHighlightedLine(line)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {compact && lines.length > displayLines.length && (
          <div className="mt-1.5 pl-8 text-[9px] text-[#64748B]">
            ... +{lines.length - displayLines.length} more commands (click to inspect full script)
          </div>
        )}
      </div>
    </div>
  );
};
