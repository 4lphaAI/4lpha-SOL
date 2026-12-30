import Link from "next/link";
import { LegalPage, type LegalSection } from "../../components/legal/LegalPage";
import { LEGAL, SITE_HOST } from "../../lib/legal";

export const metadata = { title: "Privacy Policy" };

const summary = [
  <>You do not give us a name, email or phone number to use 4lpha. We know you by your public wallet address.</>,
  <>We never ask for, and never keep, your seed phrase or private keys.</>,
  <>We do not sell your data, and we use no advertising or third-party analytics trackers.</>,
  <>Activity on the Solana blockchain is public and permanent. We cannot delete it.</>,
];

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "Who we are and what this policy covers",
    body: (
      <p>
        {LEGAL.operator.charAt(0).toUpperCase() + LEGAL.operator.slice(1)} (&quot;4lpha&quot;, &quot;we&quot;, &quot;us&quot;) operates the 4lpha website at {SITE_HOST}, the
        4lpha Android app, Sigma (our AI copilot) and the hosted trading agents (together, the &quot;Service&quot;). This
        policy explains what personal data we handle when you use the Service, why, and what you can do about it. It should be
        read with our <Link href="/terms">Terms of Service</Link>.
      </p>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <h3>Your wallet and sign-in</h3>
        <p>
          Your public wallet address. When you sign in, your wallet signs a message that moves no funds. We then keep a session,
          stored on our servers only in hashed form with an expiry time, and a matching cookie on your device.
        </p>

        <h3>Agents and trading records</h3>
        <p>
          The settings of each agent you start (strategy, market, amount and safety settings), the agent wallet created for you
          and its address, records of the operations we prepare and send, transaction signatures, activity and valuation
          history. Much of this is also public on the Solana blockchain.
        </p>

        <h3>Sigma, the AI copilot</h3>
        <p>
          The messages you type to Sigma. Before a message is saved or sent anywhere, your browser removes anything that looks
          like a seed phrase or private key, and our server checks again. To answer you, we send your messages, together with
          the market data and account details the answer needs, to an AI model provider through an AI gateway. Our server
          keeps each conversation for 24 hours after its last activity and then deletes it. Your browser keeps a list of your
          recent chats in its local storage; you can delete chats in the app or by clearing your browser&apos;s site data.
        </p>

        <h3>Strategies, simulations and 4lphaSim</h3>
        <p>
          When you simulate a strategy, we keep its rules and their earlier versions, the card from your chat with the words it
          was built from, and the results of its simulation, together with your wallet address. While it runs, everyone can see
          its name, your public name, its rules and what its simulation holds and does, in 4lphaSim, unless you turn on its Private
          switch before you start it or at any time after. After it ends, its name and one line with its result stay on your
          public page. A private or deleted strategy is not shown to anyone else. Strategies whose rules are those of a ready
          strategy or of a copy are not listed. Your wallet address and the words of your chat are never shown there. We give
          you a random public name, which you can change on the Account page. While you have a copy of a public strategy, we
          keep that your wallet copied it, to count copies.
        </p>
        <p>
          Where Sigma Lab is on in the web chat, you can paste the address of a wallet to see its trading habits. We then ask
          Phoenix for the closed trades and the open positions of that address. There we take the address out of your message before
          we store the message or send it to the AI model. We may miss one that is broken into many pieces. The trades stay in our servers&apos; memory for 10 minutes and the address for about an hour after you last used the chat,
          and neither is written to disk. The figures of the report are kept with the chat. Your browser keeps the message as
          you typed it.
        </p>

        <h3>Demo Mode</h3>
        <p>
          A random session ID in a cookie, the wallet address you used, and your virtual balances, positions and orders. We
          keep a demo session on our servers until it has been inactive for 14 days. We also use your IP address briefly to
          limit how many demo sessions can be created.
        </p>

        <h3>Technical data</h3>
        <p>
          Like any website, our servers and hosting provider receive your IP address, browser or device type and details of
          each request. These logs are used for security, debugging and preventing abuse.
        </p>

        <h3>The Android app</h3>
        <p>
          If you use the Android app: your wallet address, received through Mobile Wallet Adapter when you connect, and the
          signatures your wallet makes to sign in and to approve transactions. The app keeps your Sigma chats, your wallet connection,
          the record of a transaction you are signing and the leverage of the orders you place from the app (to show it on your
          positions) on the phone; you can delete chats in the app, and uninstalling the app removes the rest. Your Sigma
          messages go to our server as described above. The app has no push notifications and does not ask for your contacts,
          location or camera.
        </p>

        <h3>What we do not collect</h3>
        <p>
          Your name, phone number, government ID, precise location or contacts, or any email address unless you write to us. We
          never collect seed phrases or private keys.
        </p>
      </>
    ),
  },
  {
    id: "storage",
    title: "Cookies and browser storage",
    body: (
      <>
        <p>We use only cookies the Service needs to work:</p>
        <ul>
          <li>
            <code>__Host-4lpha-session</code>: keeps you signed in with your wallet.
          </li>
          <li>
            <code>__Host-4lpha-demo</code> and <code>4lpha-demo</code>: keep your Demo Mode session and tell the page that it
            is on.
          </li>
        </ul>
        <p>
          Your browser&apos;s local storage holds the wallet you last connected, display preferences (such as background and
          panel position), your Sigma chat list, and the reference of an order you are signing, so the page can pick it up
          again after a reload. We use no advertising cookies and no third-party analytics.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use your data",
    body: (
      <ul>
        <li>to provide the Service: sign you in, show your account, run your agents and build the transactions you sign;</li>
        <li>to check transactions on the blockchain, recover after errors and keep accurate records;</li>
        <li>to keep the Service secure and prevent fraud and abuse;</li>
        <li>to answer your questions and requests;</li>
        <li>to meet legal obligations.</li>
      </ul>
    ),
  },
  {
    id: "no-sale",
    title: "What we do not do",
    body: (
      <p>
        We do not sell or rent your personal data, we do not show ads, and we do not use your data to profile you for
        advertising. We do not use your Sigma conversations to train AI models; how our AI providers handle the data they
        receive is set by their own terms.
      </p>
    ),
  },
  {
    id: "sharing",
    title: "Who we share data with",
    body: (
      <>
        <p>We share data only with the providers that run the Service for us, and only what each one needs:</p>
        <ul>
          <li>
            <strong>Hosting and database</strong> (Railway): runs our servers and stores the records described above.
          </li>
          <li>
            <strong>Privy</strong>: creates and holds the agent keys under the policies we set.
          </li>
          <li>
            <strong>Solana RPC providers</strong> (Helius): our servers use them to read the blockchain and send transactions,
            which contain your wallet address.
          </li>
          <li>
            <strong>Phoenix and the Solana network</strong>: orders and transactions go to Phoenix and are recorded publicly on
            Solana.
          </li>
          <li>
            <strong>CoinGecko</strong>: our servers request market data from CoinGecko. We do not send it your personal data.
          </li>
          <li>
            <strong>AI providers</strong>: Sigma messages and the context needed to answer them go through an AI gateway (Bankr)
            to the model provider that generates the reply.
          </li>
          <li>
            <strong>Google Fonts</strong>: our website loads its typeface from Google, which receives your IP address and
            browser details when the page loads.
          </li>
        </ul>
        <p>
          We may also share data when the law requires it, to protect the rights and safety of our users or of 4lpha, or as
          part of a merger, sale or reorganisation, in which case this policy continues to apply.
        </p>
      </>
    ),
  },
  {
    id: "blockchain",
    title: "Public blockchain data",
    body: (
      <p>
        Your wallet address, balances and transactions on Solana, including your trades on Phoenix and an agent&apos;s
        permission on your account, are public and permanent. Anyone can see them, and neither we nor anyone else can delete
        them.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep data",
    body: (
      <ul>
        <li>Sign-in sessions: until they expire or you sign out.</li>
        <li>Sigma conversations on our server: 24 hours after the last message.</li>
        <li>Demo sessions: until 14 days without activity.</li>
        <li>Agent, operation and activity records: {LEGAL.recordRetention}.</li>
        <li>
          Strategies and simulations: until you delete them. What was public about them goes with them. Your public name: until
          you delete your public profile.
        </li>
        <li>Server logs: for the limited period our hosting provider keeps them.</li>
      </ul>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: (
      <>
        <ul>
          <li>Disconnect your wallet or sign out at any time.</li>
          <li>Revoke an agent&apos;s permission and withdraw your funds at any time.</li>
          <li>Delete your Sigma chats in the app, or clear your browser&apos;s site data.</li>
          <li>Make a strategy private or delete it on its page, and delete your public profile on the Account page.</li>
        </ul>
        <p>
          To ask for a copy of your data or for its deletion, email {LEGAL.contactEmail} with your wallet address. We may ask
          you to sign a message with that wallet to prove it is yours. We delete the off-chain data we hold about that address
          within {LEGAL.deletionWindow}, except what we must keep by law or to prevent fraud. Deleting data does not stop an
          agent: revoke it first.
        </p>
        <p>
          Depending on where you live, you may have further rights, such as to correct your data, restrict or object to how we
          use it, receive it in a portable format, or complain to a data protection authority.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        We store session tokens only in hashed form, keep sign-in cookies out of reach of page scripts, keep secrets on our
        servers, and restrict agent keys with policies that limit what they can sign. No system is perfectly secure, and we
        cannot guarantee that your data will never be accessed without permission.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: <p>The Service is not for anyone under 18, and we do not knowingly collect data from them.</p>,
  },
  {
    id: "transfers",
    title: "International transfers",
    body: (
      <p>
        Our providers may process data in countries other than yours, including the United States. Where the law requires it,
        we rely on appropriate safeguards for those transfers.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy. We will post the new version here with a new effective date and point out important changes
        in the Service.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: <p>Privacy questions and requests: {LEGAL.contactEmail}.</p>,
  },
];

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" summary={summary} sections={sections} />;
}
