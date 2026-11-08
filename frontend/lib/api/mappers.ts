import { FinanceAccount } from './financeAccounts';

// Card interface for credit card accounts
export interface Card {
  id: string;
  skin: string;
  holder: string;
  number: string;
  exp: string;
  cvv: string;
  status: string;
  frozen: boolean;
  controls?: {
    online: boolean;
    contactless: boolean;
    atm: boolean;
    abroad: boolean;
  };
}

// Convert finance_account (credit_card type) to Card format
export function financeAccountToCard(account: FinanceAccount): Card | null {
  if (account.account_type !== 'credit_card') {
    return null;
  }

  let details: any = {};
  try {
    if (account.description) {
      details = JSON.parse(account.description);
    }
  } catch (e) {
    console.error('Failed to parse card details:', e);
  }

  return {
    id: account.id.toString(),
    skin: account.color || details.skin || 'ocean',
    holder: account.name,
    number: account.account_number || '•••• •••• •••• ••••',
    exp: details.exp || '12/31',
    cvv: details.cvv || '•••',
    status: account.is_active ? 'Active' : 'Inactive',
    frozen: !account.is_active,
    controls: details.controls || {
      online: true,
      contactless: false,
      atm: false,
      abroad: false,
    },
  };
}

// Currency mapping for flags and symbols
const CURRENCY_MAP: Record<string, { flag: string; symbol: string }> = {
  USD: { flag: 'us', symbol: '$' },
  EUR: { flag: 'eu', symbol: '€' },
  GBP: { flag: 'gb', symbol: '£' },
  JPY: { flag: 'jp', symbol: '¥' },
  IDR: { flag: 'id', symbol: 'Rp' },
  AUD: { flag: 'au', symbol: 'A$' },
  CAD: { flag: 'ca', symbol: 'C$' },
  CNY: { flag: 'cn', symbol: '¥' },
};

export interface Wallet {
  id: string;
  code: string;
  flag: string;
  symbol: string;
  amount: number;
  limit: number;
  status: 'active' | 'inactive';
}

export function financeAccountToWallet(account: FinanceAccount): Wallet {
  const currencyInfo = CURRENCY_MAP[account.currency] || { flag: 'us', symbol: '$' };

  return {
    id: account.id.toString(),
    code: account.name, // Gunakan name dari account, bukan currency code
    flag: currencyInfo.flag,
    symbol: currencyInfo.symbol,
    amount: Number(account.balance),
    limit: Number(account.balance), // Limit sama dengan balance seperti yang diminta user
    status: account.is_active ? 'active' : 'inactive',
  };
}

export function calculateTotalBalance(accounts: FinanceAccount[], targetCurrency: string = 'USD'): number {
  // For now, just sum all balances in their original currency
  // In a real app, you'd convert currencies using exchange rates
  return accounts.reduce((total, account) => {
    if (account.is_active) {
      return total + Number(account.balance);
    }
    return total;
  }, 0);
}
