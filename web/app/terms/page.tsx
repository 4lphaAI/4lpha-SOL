import Link from "next/link";
import { Caps, LegalPage, type LegalSection } from "../../components/legal/LegalPage";
import { LEGAL, SITE_HOST } from "../../lib/legal";

export const metadata = { title: "Terms of Service" };

const PHOENIX_TERMS = "https://phoenix.trade/terms-of-service";

const summary = [
  <>4lpha is software. It never holds your funds or your keys: your own wallet owns your Phoenix trading account.</>,
  <>Trading perpetual futures with leverage can lose all the money you put in, quickly. Nothing in 4lpha is financial advice.</>,
  <>An agent you start can trade in your Phoenix account but cannot withdraw. You can pause, stop or revoke it at any time.</>,
  <>
    Every trade happens on Phoenix, whose terms exclude residents and citizens of the United States, Canada and the United
    Kingdom. If Phoenix&apos;s terms exclude you, do not use 4lpha.
  </>,
  <>The service is provided as is, and our liability is limited. Please read the full terms.</>,
];

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "Who we are and what these terms cover",
    body: (
      <>
        <p>
          These Terms of Service (the &quot;Terms&quot;) are an agreement between you and {LEGAL.operator} (&quot;4lpha&quot;,
          &quot;we&quot;, &quot;us&quot;). They cover the 4lpha website at {SITE_HOST}, the 4lpha Android app, Sigma (our AI
          copilot), the hosted trading agents and any related interface (together, the &quot;Service&quot;).
        </p>
        <p>
          By connecting a wallet to the Service or using it in any other way, you accept these Terms and our{" "}
          <Link href="/privacy">Privacy Policy</Link>. If you do not accept them, do not use the Service.
        </p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "Who can use the Service",
    body: (
      <>
        <p>You may use the Service only if all of the following are true:</p>
        <ul>
          <li>You are at least 18 years old and able to enter into a binding contract.</li>
          <li>
            You are not located in, or a resident or national of, a country or region under comprehensive sanctions, and
            you are not named on a sanctions list or owned or controlled by someone who is.
          </li>
          <li>
            You are allowed to use Phoenix under <a href={PHOENIX_TERMS}>Phoenix&apos;s own terms</a>, because every trade
            made through the Service happens on Phoenix. Phoenix&apos;s terms currently exclude residents and citizens of the
            United States, Canada and the United Kingdom, and anyone else they exclude. If Phoenix&apos;s terms exclude you,
            you must not use the Service. The Service does not check this for you: by using it, you confirm that they do not
            exclude you.
          </li>
          <li>Using the Service is legal where you live. You are responsible for following those laws, including tax rules.</li>
        </ul>
      </>
    ),
  },
  {
    id: "what-it-is",
    title: "What the Service is, and what it is not",
    body: (
      <>
        <p>
          4lpha is non-custodial software. Trades happen on Phoenix, a perpetual futures exchange on the Solana blockchain run
          by a third party, in a trader account that your own wallet owns. We never take custody of your funds and we never
          ask for your seed phrase or private key.
        </p>
        <p>
          We are not a broker, exchange, investment adviser, fiduciary or bank, and we do not operate Phoenix or Solana. We
          do not act on your behalf except through the specific, revocable permission you give an agent (section 5).
        </p>
        <p>
          Nothing in the Service is financial, investment, legal or tax advice. Strategy descriptions, backtests, historical
          figures, outcome distributions, market data and Sigma&apos;s answers are information only. You alone decide whether
          to trade, how much and when.
        </p>
      </>
    ),
  },
  {
    id: "wallet",
    title: "Your wallet and your signatures",
    body: (
      <>
        <p>
          You are responsible for your wallet, your devices and your seed phrase. Anyone who has your seed phrase controls your
          funds, and we cannot recover them.
        </p>
        <p>
          Every transaction you sign is your instruction. Read what your wallet shows before you sign. Confirmed Solana
          transactions are final and we cannot reverse them.
        </p>
        <p>
          If you paste a seed phrase or private key into the Service, we try to remove it before it is stored or sent
          anywhere. You should still treat it as exposed and move your funds to a new wallet.
        </p>
      </>
    ),
  },
  {
    id: "agents",
    title: "Agents and the permission you give them",
    body: (
      <>
        <p>
          When you start an agent, you sign a transaction that makes an agent key the position authority of your main Phoenix
          trader account. The agent key is created for you and held in a server wallet that we operate through Privy, a key
          management provider.
        </p>
        <ul>
          <li>
            <strong>What the agent can do:</strong> place and cancel orders, set stop-loss and take-profit orders, and swap
            collateral inside your Phoenix account, as the strategy and settings you chose require.
          </li>
          <li>
            <strong>What the agent cannot do:</strong> under Phoenix&apos;s rules, the agent key cannot withdraw funds from your
            Phoenix account, send them to another owner, or change who is allowed to trade. Only your wallet can.
          </li>
          <li>
            <strong>Your controls:</strong> you can pause or stop an agent, or revoke its permission, at any time. Stopping
            closes the agent&apos;s positions; you then sign the withdrawal, which also returns the permission to your wallet.
            If the Service is unavailable, you can manage your account directly at{" "}
            <a href="https://www.phoenix.trade">phoenix.trade</a> with the same wallet.
          </li>
        </ul>
        <p>
          An agent places orders without asking you each time, within the permission and settings you approved. It follows
          coded rules and limits: it may hold, skip a trade, reduce or close positions, or stop by itself, for example when
          funding changes, when a safety check fails, when a cap is reached, or when we use our emergency stop. An agent does
          not promise any result, any fill or any price, and it may not run without interruption.
        </p>
        <p>
          While an agent runs, do not trade by hand in the same Phoenix account, including through a wallet&apos;s built-in
          perpetuals feature. The agent leaves positions it did not open alone, and it may stop.
        </p>
      </>
    ),
  },
  {
    id: "manual-and-sigma",
    title: "Manual trading and Sigma",
    body: (
      <>
        <p>
          When you trade by hand, the Service builds the transaction from the values you enter and shows estimates (entry
          price, fees, liquidation price, loss at your stop) before you sign. Results can differ from estimates because of
          price moves, slippage and partial fills.
        </p>
        <p>
          Sigma is an AI copilot. It answers questions and can turn what you type into an order draft. Code, not the AI,
          calculates every number in a draft, and nothing is placed until you review it and sign it in your wallet. Sigma can
          still misunderstand you, be wrong or be unavailable. Check every draft before you sign.
        </p>
      </>
    ),
  },
  {
    id: "demo",
    title: "Demo Mode",
    body: (
      <p>
        Demo Mode uses virtual USDC on live prices. Fills are simulated and no real funds move. A simulation leaves out real
        conditions such as liquidity, queue position, partial fills and outages, so demo results do not predict real results.
        Demo balances have no value and may be reset or deleted at any time.
      </p>
    ),
  },
  {
    id: "community",
    title: "Simulations and 4lphaSim",
    body: (
      <>
        <p>
          Backtests and simulations use virtual USDC. No real funds move, and results do not predict what a strategy would do
          with real funds. A strategy you simulate is public in 4lphaSim unless you turn on its Private switch. It is the work
          of the user who made it: we do not check or recommend it, and its place in the list only reflects its simulated return.
        </p>
        <p>
          While a strategy of yours is public, you allow us to show it and other users to copy its rules. They may keep, change
          and publish their copy also after yours is private or deleted. Do not use a name that misleads, insults or belongs to someone else. We may
          hide a strategy or replace a name at any time.
        </p>
      </>
    ),
  },
  {
    id: "risks",
    title: "Risks you accept",
    body: (
      <>
        <p>
          <strong>
            Trading perpetual futures with leverage is high risk. You can lose all the funds you deposit, and losses can happen
            within minutes.
          </strong>{" "}
          By using the Service you accept these risks, among others:
        </p>
        <ul>
          <li>
            <strong>Leverage and liquidation.</strong> A small price move can cause a large loss. If your margin falls below
            Phoenix&apos;s maintenance requirement, your position can be liquidated.
          </li>
          <li>
            <strong>Funding.</strong> Funding rates change every hour and can turn negative. A strategy that earns funding loses
            money when funding turns against it. The current rate is not an expected return.
          </li>
          <li>
            <strong>Collateral.</strong> Phoenix discounts spot collateral and may convert it automatically to cover debt, at
            prices neither you nor we control.
          </li>
          <li>
            <strong>Orders and triggers.</strong> Stop-loss and take-profit orders trigger on Phoenix&apos;s mark price. They
            can fill late, at a worse price, or not at all, and prices can gap past them.
          </li>
          <li>
            <strong>The agent key.</strong> The agent key cannot withdraw, but a fault in our software or a compromise of the
            key could still lose value in your account: bad trades, collateral swaps at poor prices, or fees taken through
            Phoenix&apos;s builder fee program. We use limits and key policies to reduce this risk; we cannot remove it.
          </li>
          <li>
            <strong>Software and networks.</strong> Smart contracts, the Solana network, RPC providers, wallets, Privy, Jupiter
            (which Phoenix uses for collateral swaps) and our own servers can fail, be attacked, slow down or change. That can
            delay or prevent orders, stops, rebalancing or withdrawals.
          </li>
          <li>
            <strong>Data.</strong> Prices, funding rates and other data from Phoenix, CoinGecko and other sources can be late,
            wrong or missing.
          </li>
          <li>
            <strong>History is not a forecast.</strong> Backtests, historical yields and outcome distributions describe the past
            under stated assumptions. They are not expected returns.
          </li>
          <li>
            <strong>Law and tax.</strong> Rules for digital assets and derivatives are changing and may limit your use of the
            Service or of Phoenix. Taxes on your trading are your responsibility.
          </li>
          <li>
            <strong>New software.</strong> The Service is new and changes often. Features can change or stop.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "fees",
    title: "Fees and costs",
    body: (
      <ul>
        <li>Phoenix charges trading fees and settles funding payments. Collateral swaps have their own costs.</li>
        <li>
          Solana network fees and account rent are usually paid in SOL from your wallet. We may choose to pay some of them for
          you, for example an agent&apos;s own transaction fees or the cost of opening your Phoenix account, and we may stop
          doing so at any time.
        </li>
        <li>
          Any fee 4lpha charges, such as a builder fee on orders, is shown in the Service before you approve it. We may change
          our fees for future orders and agents.
        </li>
      </ul>
    ),
  },
  {
    id: "third-parties",
    title: "Third-party services",
    body: (
      <>
        <p>
          The Service relies on services we do not control, including Phoenix, the Solana network, wallet apps (such as
          Solflare, Phantom and the Seeker wallet), Privy, Helius, Jupiter, CoinGecko, AI model providers and app stores. Their
          own terms and privacy policies apply to your use of them, and we are not responsible for them.
        </p>
        <p>
          Market data shown in the Service comes from Phoenix and from CoinGecko, and is labelled with its source where it
          appears.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>break any law or sanctions rule, or help anyone else do so;</li>
          <li>manipulate markets, wash trade or trade on behalf of others without their permission;</li>
          <li>access accounts, wallets or data that are not yours;</li>
          <li>disrupt, overload, probe or attack the Service, or bypass its limits or security;</li>
          <li>scrape the Service or call its interfaces by automated means beyond normal personal use;</li>
          <li>reverse engineer the Service, except where the law allows it.</li>
        </ul>
      </>
    ),
  },
  {
    id: "mobile",
    title: "The Android app and app stores",
    body: (
      <>
        <p>
          We give you a limited, personal, non-exclusive, non-transferable and revocable license to install and use the 4lpha
          Android app on devices you own or control, under these Terms.
        </p>
        <p>
          These Terms are between you and 4lpha only. Solana Mobile, Inc., the Solana dApp Store and any other app store or
          platform you get the app from are not parties to these Terms. They have no duty to maintain or support the app and
          are not responsible for the app, its content or any claim about it, including product liability, legal compliance or
          intellectual property claims. To the extent the law allows, sections 15 and 16 also protect them. The app
          store&apos;s own terms apply to your download.
        </p>
      </>
    ),
  },
  {
    id: "ip",
    title: "Intellectual property and feedback",
    body: (
      <p>
        The Service, including its software, design and text, belongs to 4lpha or its licensors, except third-party data and
        open-source components, which stay under their own licenses. If you send us feedback, we may use it without any
        obligation to you.
      </p>
    ),
  },
  {
    id: "suspension",
    title: "Suspension, termination and changes",
    body: (
      <>
        <p>
          We may change, suspend or stop any part of the Service at any time, including stopping agents or using our emergency
          stop, for example for security, legal or technical reasons. Your Phoenix account and your funds stay under your
          wallet&apos;s control, and you can always manage them at phoenix.trade.
        </p>
        <p>You can stop using the Service at any time. Revoke any agent and withdraw your funds when you leave.</p>
        <p>
          We may update these Terms. We will post the new version here with a new effective date, and we will point out
          important changes in the Service. If you keep using the Service after a change takes effect, you accept the new
          Terms.
        </p>
      </>
    ),
  },
  {
    id: "warranties",
    title: "No warranties",
    body: (
      <Caps>
        THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot;, WITHOUT WARRANTIES OF ANY KIND, WHETHER
        EXPRESS, IMPLIED OR STATUTORY, INCLUDING ANY WARRANTY OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE OR
        NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE, ANY AGENT, ORDER, DATA OR AI OUTPUT WILL BE ACCURATE, COMPLETE,
        TIMELY, SECURE, UNINTERRUPTED OR FREE OF ERRORS, OR THAT ANY STRATEGY WILL MAKE MONEY OR AVOID LOSSES.
      </Caps>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: (
      <>
        <Caps>
          TO THE MAXIMUM EXTENT PERMITTED BY LAW, 4LPHA AND ITS AFFILIATES, OFFICERS, CONTRIBUTORS AND SERVICE PROVIDERS WILL
          NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY OR PUNITIVE DAMAGES, OR FOR ANY LOSS OF
          PROFITS, REVENUE, DATA, DIGITAL ASSETS OR TRADING LOSSES, ARISING OUT OF OR RELATING TO THE SERVICE OR THESE TERMS,
          WHETHER IN CONTRACT, TORT OR ANY OTHER THEORY, EVEN IF WE WERE TOLD SUCH DAMAGES WERE POSSIBLE.
        </Caps>
        <Caps>
          OUR TOTAL LIABILITY FOR ALL CLAIMS RELATING TO THE SERVICE IS LIMITED TO THE GREATER OF (A) THE FEES YOU PAID TO
          4LPHA IN THE 12 MONTHS BEFORE THE EVENT GIVING RISE TO THE CLAIM AND (B) USD 100.
        </Caps>
        <p>
          Some places do not allow some of these exclusions or limits. Where that is the case, they apply only as far as the
          law allows.
        </p>
      </>
    ),
  },
  {
    id: "indemnity",
    title: "Indemnity",
    body: (
      <p>
        You agree to defend, indemnify and hold harmless 4lpha and its affiliates, officers and contributors from any claim,
        loss or cost (including reasonable legal fees) that arises from your use of the Service, your breach of these Terms, or
        your violation of any law or anyone else&apos;s rights.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law and disputes",
    body: (
      <p>
        These Terms are governed by the laws of {LEGAL.governingLaw}, without regard to its conflict of law rules. Before
        starting any formal dispute, contact us at {LEGAL.contactEmail} and give us 30 days to try to resolve it informally. Any
        dispute that remains will be resolved in {LEGAL.disputeVenue}.
      </p>
    ),
  },
  {
    id: "general",
    title: "General",
    body: (
      <p>
        These Terms and the Privacy Policy are the whole agreement between you and us about the Service. If a part of these
        Terms cannot be enforced, the rest stays in effect. If we do not enforce a right, we have not given it up. You may not
        transfer your rights under these Terms; we may transfer ours as part of a merger, sale or reorganisation. We are not
        responsible for delays or failures caused by events outside our reasonable control.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: <p>Questions about these Terms: {LEGAL.contactEmail}.</p>,
  },
];

export default function TermsPage() {
  return <LegalPage title="Terms of Service" summary={summary} sections={sections} />;
}
