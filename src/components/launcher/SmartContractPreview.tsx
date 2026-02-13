import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Copy, Check } from 'lucide-react';
import { TokenFormData } from './TokenConfigForm';

interface SmartContractPreviewProps {
  formData: TokenFormData;
}

export const SmartContractPreview = ({ formData }: SmartContractPreviewProps) => {
  const [copied, setCopied] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);

  const code = generateContractCode(formData);
  const lines = code.split('\n');

  useEffect(() => {
    setVisibleLines(0);
    const timer = setInterval(() => {
      setVisibleLines((prev) => {
        if (prev >= lines.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 30);
    return () => clearInterval(timer);
  }, [formData.name, formData.symbol, formData.supply, formData.decimals]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      className="terminal-bg rounded-2xl overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/40 border-b border-neon-cyan/10">
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
            <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
            <div className="w-3 h-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex items-center gap-2 text-neon-cyan/70 text-xs font-mono">
            <Terminal className="w-3.5 h-3.5" />
            <span>program_instructions.rs</span>
          </div>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-white/40 hover:text-neon-cyan transition-colors px-2 py-1 rounded hover:bg-white/5"
        >
          <AnimatePresence mode="wait">
            {copied ? (
              <motion.div
                key="check"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="flex items-center gap-1.5 text-neon-green"
              >
                <Check className="w-3.5 h-3.5" />
                Copied!
              </motion.div>
            ) : (
              <motion.div
                key="copy"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Code Content */}
      <div className="p-4 overflow-x-auto max-h-[400px] overflow-y-auto">
        <pre className="text-xs leading-relaxed">
          {lines.slice(0, visibleLines).map((line, i) => (
            <div key={i} className="flex">
              <span className="text-white/20 select-none w-8 text-right mr-4 flex-shrink-0">
                {i + 1}
              </span>
              <span
                dangerouslySetInnerHTML={{
                  __html: syntaxHighlight(line),
                }}
              />
            </div>
          ))}
          {visibleLines < lines.length && (
            <motion.span
              className="inline-block w-2 h-4 bg-neon-cyan ml-12"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          )}
        </pre>
      </div>
    </motion.div>
  );
};

function syntaxHighlight(line: string): string {
  return line
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Keywords
    .replace(
      /\b(use|pub|fn|let|const|mut|struct|impl|return|async|await|if|else|match|for|in|type|mod|crate|self|super|where|trait|enum)\b/g,
      '<span style="color: #ff006e">$1</span>'
    )
    // Strings
    .replace(
      /(".*?")/g,
      '<span style="color: #39ff14">$1</span>'
    )
    // Numbers
    .replace(
      /\b(\d+)\b/g,
      '<span style="color: #febc2e">$1</span>'
    )
    // Comments
    .replace(
      /(\/\/.*)/g,
      '<span style="color: rgba(255,255,255,0.3)">$1</span>'
    )
    // Types/functions
    .replace(
      /\b(Pubkey|Token|Mint|Account|Context|Result|SystemProgram|TokenProgram|InitializeMint|MintTo|CreateAccount)\b/g,
      '<span style="color: #00f0ff">$1</span>'
    );
}

function generateContractCode(formData: TokenFormData): string {
  const name = formData.name || 'MyToken';
  const symbol = formData.symbol || 'TOKEN';
  const supply = formData.supply || '1000000';
  const decimals = formData.decimals || '9';

  return `// Solana Token Program Instructions
// Generated for: ${name} ($${symbol})

use solana_program::{
    account_info::AccountInfo,
    entrypoint,
    entrypoint::ProgramResult,
    pubkey::Pubkey,
    msg,
    system_instruction,
};

use spl_token::instruction::{
    InitializeMint,
    MintTo,
};

// Token Configuration
pub const TOKEN_NAME: &str = "${name}";
pub const TOKEN_SYMBOL: &str = "${symbol}";
pub const TOKEN_DECIMALS: u8 = ${decimals};
pub const INITIAL_SUPPLY: u64 = ${supply};

// Mint Size (82 bytes for SPL Token)
pub const MINT_SIZE: u64 = 82;

pub fn create_token_mint(
    payer: &Pubkey,
    mint: &Pubkey,
    mint_authority: &Pubkey,
    freeze_authority: Option<&Pubkey>,
    decimals: u8,
) -> Result<Vec<Instruction>, ProgramError> {
    let lamports = Rent::get()?.minimum_balance(MINT_SIZE as usize);
    
    // Step 1: CreateAccount for mint
    let create_account_ix = system_instruction::create_account(
        payer,
        mint,
        lamports,
        MINT_SIZE,
        &spl_token::id(),
    );

    // Step 2: InitializeMint
    let init_mint_ix = spl_token::instruction::initialize_mint(
        &spl_token::id(),
        mint,
        mint_authority,
        freeze_authority,
        decimals,
    )?;

    msg!("Token mint created: {}", mint);
    msg!("Decimals: {}", decimals);
    
    Ok(vec![create_account_ix, init_mint_ix])
}

pub fn mint_initial_supply(
    mint: &Pubkey,
    destination: &Pubkey,
    authority: &Pubkey,
    amount: u64,
) -> Result<Instruction, ProgramError> {
    // Calculate total with decimals
    let total = amount * 10u64.pow(TOKEN_DECIMALS as u32);
    
    let mint_ix = spl_token::instruction::mint_to(
        &spl_token::id(),
        mint,
        destination,
        authority,
        &[],
        total,
    )?;

    msg!("Minted {} tokens to {}", amount, destination);
    
    Ok(mint_ix)
}

// Token: ${name} ($${symbol})
// Supply: ${Number(supply).toLocaleString()} × 10^${decimals}
// Network: Solana Devnet
// Status: Ready for deployment`;
}
