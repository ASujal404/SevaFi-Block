# Premium Components - API Reference

## Component Imports and Usage

### 1. AnimatedBlockchainBG

**Purpose**: Canvas-based animated blockchain particle network background

```jsx
import AnimatedBlockchainBG from '../components/AnimatedBlockchainBG';

// Usage (fill entire container)
<AnimatedBlockchainBG />
```

**Props**: None

**Features**:
- Self-contained canvas rendering
- Responsive to container size
- Continuous particle animation
- Automatic cleanup on unmount

**Styling Requirements**:
```jsx
// Parent should have:
className="relative min-h-screen"
// or use as direct child of container
```

---

### 2. LiveWeb3Counters

**Purpose**: Display animated real-time Web3 statistics

```jsx
import LiveWeb3Counters from '../components/LiveWeb3Counters';

// Usage
<LiveWeb3Counters />
```

**Props**: None (hardcoded stats - ready for dynamic data)

**Current Data**:
```javascript
{
  donations: "1.2M+",
  transactions: "5.6K+",
  ngos: "89"
}
```

**To Connect Real Data**:
```jsx
const [stats, setStats] = useState({
  donations: 0,
  transactions: 0,
  ngos: 0
});

useEffect(() => {
  // Fetch from contract
  fetchStats().then(setStats);
}, []);

// Render with state
<LiveWeb3Counters stats={stats} />
```

**Modifiable Elements**:
- Stat values
- Stat labels
- Icon components
- Card backgrounds
- Animation delays

---

### 3. WalletStatus

**Purpose**: Display connected wallet information in fixed position

```jsx
import WalletStatus from '../components/WalletStatus';

// Usage
<WalletStatus 
  account="0x1234567890abcdef1234567890abcdef12345678"
  chainId={11155111}
/>
```

**Props**:
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| account | string | Yes | Full wallet address (0x...) |
| chainId | number | Yes | Network chain ID |

**Network ID Mapping**:
```javascript
{
  1: "Ethereum Mainnet",
  11155111: "Sepolia Testnet",
  137: "Polygon Mainnet",
  80002: "Polygon Amoy Testnet",
  10: "Optimism",
  42161: "Arbitrum"
}
```

**Example**:
```jsx
const { account } = useWallet();
const [chainId, setChainId] = useState(null);

return <WalletStatus account={account} chainId={chainId} />;
```

**Features**:
- Fixed top-right positioning
- Truncates address (0x...xxxx)
- Network name display
- Connection status pulse
- Auto-hides when account is null

---

### 4. PremiumFeatureCard

**Purpose**: Enhanced feature card with 3D tilt and glow effects

```jsx
import PremiumFeatureCard from '../components/PremiumFeatureCard';

// Usage
<PremiumFeatureCard 
  feature={{
    icon: YourIcon,
    title: "Feature Title",
    description: "Feature description",
    color: "bg-blue-500/20 text-blue-400"
  }}
  index={0}
/>
```

**Props**:
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| feature | Object | Yes | Feature data object |
| feature.icon | Component | Yes | React icon component |
| feature.title | string | Yes | Card title |
| feature.description | string | Yes | Card description |
| feature.color | string | Yes | Tailwind color classes |
| index | number | Yes | Card position (for stagger delay) |

**Color Classes**:
```javascript
"bg-blue-500/20 text-blue-400"     // Blue
"bg-green-500/20 text-green-400"   // Green
"bg-purple-500/20 text-purple-400" // Purple
"bg-red-500/20 text-red-400"       // Red
"bg-yellow-500/20 text-yellow-400" // Yellow
"bg-indigo-500/20 text-indigo-400" // Indigo
```

**Example**:
```jsx
const feature = {
  icon: Shield,
  title: "Immutable Records",
  description: "Every transaction recorded on blockchain...",
  color: "bg-blue-500/20 text-blue-400"
};

<PremiumFeatureCard feature={feature} index={0} />
```

**Interactions**:
- Mouse tracking → 3D tilt (±10 degrees)
- Hover → Icon rotation (360°)
- Hover → Glow opacity increase
- Click → Shine effect animation

---

### 5. TransparencyFlow

**Purpose**: 4-step process visualization with animated connectors

```jsx
import TransparencyFlow from '../components/TransparencyFlow';

// Usage
<TransparencyFlow />
```

**Props**: None (hardcoded steps)

**Steps**:
```javascript
[
  {
    number: 1,
    icon: Heart,
    label: "Donate",
    description: "Contribute funds to causes you care about"
  },
  {
    number: 2,
    icon: Shield,
    label: "Secure",
    description: "Funds recorded on blockchain immutably"
  },
  {
    number: 3,
    icon: CheckCircle,
    label: "Verify",
    description: "Independent validators confirm milestone"
  },
  {
    number: 4,
    icon: TrendingUp,
    label: "Impact",
    description: "Measurable results tracked on-chain"
  }
]
```

**To Customize Steps**:
Edit component's `steps` array directly

**Animations**:
- Step badges: Scale + fade (staggered)
- Connector lines: Scale from left
- Delay between steps: 150ms

---

### 6. PremiumCTA

**Purpose**: Premium button and CTA section components

#### PremiumCTA Button

```jsx
import { PremiumCTA } from '../components/PremiumCTA';

// Usage - Primary variant
<PremiumCTA onClick={handleClick}>
  Connect Wallet
</PremiumCTA>

// Usage - Secondary variant
<PremiumCTA variant="secondary" onClick={handleClick}>
  Learn More
</PremiumCTA>

// Usage - Different size
<PremiumCTA size="sm" onClick={handleClick}>
  Small Button
</PremiumCTA>
```

**Props**:
| Prop | Type | Default | Options |
|------|------|---------|---------|
| children | ReactNode | Required | Any content |
| onClick | function | () => {} | Button click handler |
| variant | string | "primary" | "primary", "secondary" |
| size | string | "lg" | "sm", "md", "lg" |

**Color Schemes**:
```javascript
// Primary
from-purple-600 to-pink-600

// Secondary
from-slate-700 to-slate-800
```

**Size Classes**:
```javascript
sm: "px-6 py-2 text-sm"
md: "px-8 py-3 text-base"
lg: "px-10 py-4 text-lg"
```

#### CTASection Component

```jsx
import { CTASection } from '../components/PremiumCTA';

// Usage
<CTASection account={account} />
```

**Props**:
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| account | string | No | Wallet address (changes button text) |

**Display Logic**:
```javascript
if (account) {
  buttonText = "Go to Dashboard"
} else {
  buttonText = "Connect Wallet"
}
```

**Content**:
- Headline: "Make Your Impact Count"
- Subheading: "Join a movement of transparent giving..."
- Trust indicators: No middlemen, no fraud, 100% transparent, on-chain verified

**Example**:
```jsx
const { account } = useWallet();

return <CTASection account={account} />;
```

---

### 7. AnimatedSevaFi (Existing Component)

**Purpose**: Animated SevaFi logo with gradient effects

```jsx
import AnimatedSevaFi from '../components/AnimatedSevaFi';

// Usage
<AnimatedSevaFi />
```

**Props**: None

**Features**:
- Gradient text animation
- Smooth color transitions
- Responsive sizing

---

## Complete Integration Example

```jsx
import { useState, useEffect } from 'react';
import { useWallet } from '../contexts/WalletContext';
import AnimatedSevaFi from '../components/AnimatedSevaFi';
import AnimatedBlockchainBG from '../components/AnimatedBlockchainBG';
import LiveWeb3Counters from '../components/LiveWeb3Counters';
import WalletStatus from '../components/WalletStatus';
import PremiumFeatureCard from '../components/PremiumFeatureCard';
import TransparencyFlow from '../components/TransparencyFlow';
import { CTASection, PremiumCTA } from '../components/PremiumCTA';
import { Shield } from 'lucide-react';

export default function MyPage() {
  const { account } = useWallet();
  const [chainId, setChainId] = useState(null);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_chainId' })
        .then(id => setChainId(parseInt(id, 16)))
        .catch(console.error);
    }
  }, []);

  const features = [
    {
      icon: Shield,
      title: 'Feature Title',
      description: 'Feature description text here',
      color: 'bg-blue-500/20 text-blue-400'
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Background */}
      <AnimatedBlockchainBG />

      {/* Wallet Status */}
      {account && <WalletStatus account={account} chainId={chainId} />}

      {/* Hero */}
      <section className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AnimatedSevaFi />
          <h1 className="text-5xl font-bold">Your Headline</h1>
          <PremiumCTA onClick={() => {}}>Get Started</PremiumCTA>
        </div>
      </section>

      {/* Stats */}
      <LiveWeb3Counters />

      {/* Flow */}
      <TransparencyFlow />

      {/* Features */}
      <section>
        {features.map((feature, i) => (
          <PremiumFeatureCard key={i} feature={feature} index={i} />
        ))}
      </section>

      {/* CTA */}
      <CTASection account={account} />
    </div>
  );
}
```

---

## Styling & Customization

### Tailwind Classes Used

**Gradients**:
```
bg-gradient-to-r from-purple-600 to-pink-600
bg-gradient-to-b from-blue-500 to-transparent
```

**Glassmorphism**:
```
backdrop-blur-xl
border border-white/20
bg-black/50
```

**Effects**:
```
blur-lg
drop-shadow-lg
shadow-glow
```

**Spacing**:
```
p-4 p-6 p-8    // Padding
m-4 m-6 m-8    // Margin
gap-4 gap-6    // Gap between flex items
```

---

## Animation Properties

### Common Transitions

```jsx
// Fast
transition={{ duration: 0.3 }}

// Normal
transition={{ duration: 0.6 }}

// Slow
transition={{ duration: 1 }}

// Smooth entrance
transition={{ duration: 0.8, delay: 0.2 }}

// Spring physics
transition={{ type: "spring", bounce: 0.3 }}
```

### Framer Motion Variants

```jsx
// Fade In
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}

// Slide Up
initial={{ y: 20 }}
animate={{ y: 0 }}

// Scale
initial={{ scale: 0.9 }}
animate={{ scale: 1 }}

// Rotate
initial={{ rotate: -180 }}
animate={{ rotate: 0 }}

// Combined
initial={{ opacity: 0, y: 20, scale: 0.9 }}
animate={{ opacity: 1, y: 0, scale: 1 }}
```

---

## Performance Tips

1. **Use `whileInView`** for scroll-triggered animations
2. **Memoize components** that don't need frequent re-renders
3. **Use `requestAnimationFrame`** for canvas (already done)
4. **Avoid animating layout properties** (use transform instead)
5. **Use `will-change`** for complex animations
6. **Profile in DevTools** to check 60fps

---

## Browser Support

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Canvas | ✅ | ✅ | ✅ | ✅ |
| Framer Motion | ✅ | ✅ | ✅ | ✅ |
| Backdrop Filter | ✅ | ✅ | ✅ (10.1+) | ✅ |
| CSS Grid | ✅ | ✅ | ✅ | ✅ |
| Gradients | ✅ | ✅ | ✅ | ✅ |

---

## Common Issues & Solutions

**Issue**: Animation stuttering
**Solution**: Check `will-change` property, profile in DevTools

**Issue**: Animations feel slow
**Solution**: Reduce `duration` value (0.6 → 0.3)

**Issue**: Card glow too bright
**Solution**: Adjust opacity in color classes (0.2 → 0.1)

**Issue**: Canvas not rendering
**Solution**: Check parent has `position: relative`

---

## Version History

```
v1.0 - Initial premium components
  • AnimatedBlockchainBG
  • LiveWeb3Counters
  • WalletStatus
  • PremiumFeatureCard
  • TransparencyFlow
  • PremiumCTA
  
Future v1.1
  • Feature modals
  • Live data connection
  • Advanced interactions
```

---

**Last Updated**: 2024
**Status**: Production Ready ✅
