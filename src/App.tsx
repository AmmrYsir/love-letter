import { useState, useEffect, useRef } from 'react';
import { FloatingHearts } from './components/FloatingHearts';
import { MusicPlayer } from './components/MusicPlayer';
import { Envelope } from './components/Envelope';
import { Edit2, X, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

// Import local photo assets
import photo1 from './assets/photo_2026-06-16_14-11-53.jpg';
import photo2 from './assets/photo_2026-06-16_14-11-54.jpg';
import photo3 from './assets/photo_2026-06-16_14-11-54 (2).jpg';
import photo4 from './assets/photo_2026-06-16_14-12-05.jpg';
import photo5 from './assets/photo_2026-06-16_14-12-05 (2).jpg';

const PRESET_PARAGRAPHS = [
	"ああ、私の愛しい花よ、君がいてくれて本当に感謝している。こんなにも愛せる女性に出会えるなんて、夢にも思わなかった。",
	"多くの女性を知っているけれど、私の心をときめかせるのはあなただけ。毎朝毎晩、あなたの存在を待ち望んでいる。おはようとおやすみは、私にとって日々の欠かせないものだ。",
	"既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚 既婚"
];

const DODGE_MESSAGES = [
	"いいえ",
	"本当に？ 🥺",
	"もう一度考えて！ 💖",
	"おねがい！ 🌹",
	"ダメだよ！ 🙅‍♀️",
	"こっちを押してみて！ 😜",
	"エラー：選択不可 🔒",
	"お見事！ ✨",
	"『はい』を選んでね！ 💕"
];

// Photo config with captions and fanning rotation angles
const MEMORY_PHOTOS = [
	{ src: photo1, caption: "大切な思い出 📸", angle: "-12deg" },
	{ src: photo2, caption: "お気に入りの笑顔 ✨", angle: "-6deg" },
	{ src: photo3, caption: "温かいひととき ☕", angle: "0deg" },
	{ src: photo4, caption: "二人だけの時間 💕", angle: "6deg" },
	{ src: photo5, caption: "これからもずっと一緒に ♾️", angle: "12deg" }
];

export default function App() {
	// Navigation / UI States
	const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
	const [showLetterScreen, setShowLetterScreen] = useState(false);
	const [acceptedProposal, setAcceptedProposal] = useState(false);

	// Animation timing for letter text
	const [activeParagraphs, setActiveParagraphs] = useState<number[]>([]);

	// Customization States
	const [sender, setSender] = useState('Nao');
	const [recipient, setRecipient] = useState('My Baby >:3');
	const [paragraphs, setParagraphs] = useState<string[]>(PRESET_PARAGRAPHS);
	const [isEditing, setIsEditing] = useState(false);

	// Temp states for editing inputs
	const [tempSender, setTempSender] = useState(sender);
	const [tempRecipient, setTempRecipient] = useState(recipient);
	const [tempParagraphs, setTempParagraphs] = useState(paragraphs.join('\n\n'));

	// Dodging "No" Button States
	const [noBtnPos, setNoBtnPos] = useState<{ x: number; y: number } | null>(null);
	const [dodgeCount, setDodgeCount] = useState(0);
	const noBtnRef = useRef<HTMLButtonElement>(null);
	const proposalBtnsRef = useRef<HTMLDivElement>(null);

	// Trigger letter fade-in sequence when letter screen shows
	useEffect(() => {
		if (showLetterScreen) {
			setActiveParagraphs([]);

			// Animate paragraphs in sequentially
			paragraphs.forEach((_, idx) => {
				setTimeout(() => {
					setActiveParagraphs((prev) => [...prev, idx]);
				}, (idx + 1) * 1200);
			});

			// Animate the proposal box in after all paragraphs
			setTimeout(() => {
				setActiveParagraphs((prev) => [...prev, paragraphs.length]);
			}, (paragraphs.length + 1) * 1200);
		}
	}, [showLetterScreen, paragraphs]);

	// Break wax seal action
	const handleOpenEnvelope = () => {
		setIsEnvelopeOpen(true);
		// Wait for the envelope flap animation to play out before sliding out the full screen letter
		setTimeout(() => {
			setShowLetterScreen(true);
		}, 1500);
	};

	// Dodging "No" Button function
	const handleDodgeNoButton = () => {
		const nextDodge = dodgeCount + 1;
		setDodgeCount(nextDodge);

		const container = proposalBtnsRef.current;
		if (!container) return;

		const containerWidth = container.offsetWidth;
		const buttonWidth = noBtnRef.current?.offsetWidth || 100;

		// Constrain horizontal movement within container bounds
		const randomX = Math.random() * (containerWidth - buttonWidth);

		// Constrain vertical movement within a small safe range (-50px to +50px)
		// so it never causes scrollbars in the letter body or viewport
		const randomY = (Math.random() * 100) - 50;

		setNoBtnPos({ x: randomX, y: randomY });

		// Trigger mini sparkle confetti relative to the button's viewport position
		const rect = noBtnRef.current?.getBoundingClientRect();
		if (rect) {
			confetti({
				particleCount: 5,
				angle: Math.random() * 360,
				spread: 50,
				origin: {
					x: (rect.left + rect.width / 2) / window.innerWidth,
					y: (rect.top + rect.height / 2) / window.innerHeight
				},
				colors: ['#ff4d6d', '#ff758f', '#f4d068']
			});
		}
	};

	// Accept Proposal Action
	const handleAcceptProposal = () => {
		setAcceptedProposal(true);
		setShowLetterScreen(false);

		// Launch primary massive confetti explosion
		const duration = 5 * 1000;
		const animationEnd = Date.now() + duration;
		const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

		const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

		const interval = window.setInterval(() => {
			const timeLeft = animationEnd - Date.now();

			if (timeLeft <= 0) {
				return clearInterval(interval);
			}

			const particleCount = 50 * (timeLeft / duration);
			confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
			confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
		}, 250);
	};

	// Reset function to close the letter and envelope
	const handleReset = () => {
		setIsEnvelopeOpen(false);
		setShowLetterScreen(false);
		setAcceptedProposal(false);
		setDodgeCount(0);
		setNoBtnPos(null);
		setActiveParagraphs([]);
	};

	// Save customized letter details
	const handleSaveCustomization = () => {
		setSender(tempSender);
		setRecipient(tempRecipient);

		// Split text into paragraphs by double newlines
		const splitParagraphs = tempParagraphs
			.split('\n\n')
			.map(p => p.trim())
			.filter(p => p.length > 0);

		setParagraphs(splitParagraphs.length > 0 ? splitParagraphs : PRESET_PARAGRAPHS);
		setIsEditing(false);
	};

	// Open customizer
	const handleOpenCustomizer = () => {
		setTempSender(sender);
		setTempRecipient(recipient);
		setTempParagraphs(paragraphs.join('\n\n'));
		setIsEditing(true);
	};

	return (
		<>
			{/* Background Hearts */}
			<FloatingHearts />

			{/* Music Player */}
			<MusicPlayer />

			{/* MAIN VIEW */}
			{!showLetterScreen && !acceptedProposal && (
				<Envelope
					isOpen={isEnvelopeOpen}
					onOpen={handleOpenEnvelope}
					sender={sender}
					recipient={recipient}
				/>
			)}

			{/* FULL SCREEN LETTER OVERLAY */}
			<div className={`letter-screen-overlay ${showLetterScreen ? 'show' : ''}`}>
				{showLetterScreen && (
					<div className="letter-paper">
						{/* Close Button */}
						<button
							className="close-overlay-btn"
							onClick={() => setShowLetterScreen(false)}
							aria-label="手紙を閉じる"
							title="手紙を閉じる"
						>
							<X size={20} />
						</button>

						{/* Customization Toggle Button */}
						{!isEditing && (
							<button
								className="customization-toggle"
								onClick={handleOpenCustomizer}
								aria-label="手紙の内容を編集"
								title="手紙を編集"
							>
								<Edit2 size={16} />
							</button>
						)}

						<div className="letter-scroll-body">
							{isEditing ? (
								/* EDITING VIEW */
								<div className="letter-editor-container">
									<h3 className="editor-title">ラブレターの編集</h3>

									<div className="editor-group">
										<label htmlFor="edit-recipient">宛名（相手の名前）:</label>
										<input
											id="edit-recipient"
											type="text"
											className="editor-input"
											value={tempRecipient}
											onChange={(e) => setTempRecipient(e.target.value)}
										/>
									</div>

									<div className="editor-group">
										<label htmlFor="edit-sender">差出人（あなたの名前）:</label>
										<input
											id="edit-sender"
											type="text"
											className="editor-input"
											value={tempSender}
											onChange={(e) => setTempSender(e.target.value)}
										/>
									</div>

									<div className="editor-group">
										<label htmlFor="edit-content">手紙の本文（空行で段落を分けることができます）:</label>
										<textarea
											id="edit-content"
											className="editor-textarea"
											value={tempParagraphs}
											onChange={(e) => setTempParagraphs(e.target.value)}
										/>
									</div>

									<div className="editor-actions">
										<button className="editor-btn cancel" onClick={() => setIsEditing(false)}>
											キャンセル
										</button>
										<button className="editor-btn save" onClick={handleSaveCustomization}>
											変更を保存
										</button>
									</div>
								</div>
							) : (
								/* READING VIEW */
								<>
									<header className="letter-header">
										<h2 className="letter-salutation">親愛なる {recipient} へ</h2>
										<div className="letter-date">
											{new Date().toLocaleDateString('ja-JP', {
												year: 'numeric',
												month: 'long',
												day: 'numeric',
											})}
										</div>
									</header>

									<main className="letter-paragraphs">
										{paragraphs.map((pText, idx) => (
											<p
												key={idx}
												className={activeParagraphs.includes(idx) ? 'animate-in' : ''}
											>
												{pText}
											</p>
										))}
									</main>

									<footer className={`letter-valediction ${activeParagraphs.includes(paragraphs.length) ? 'animate-in' : ''}`}>
										<div className="valediction-closing">愛を込めて、</div>
										<div className="valediction-signature">{sender}</div>
									</footer>

									{/* PROPOSAL QUESTION BLOCK */}
									<section className={`love-proposal-container ${activeParagraphs.includes(paragraphs.length) ? 'animate-in' : ''}`}>
										<h3 className="proposal-title">私のバレンタインになってくれますか？ 💖</h3>
										<div ref={proposalBtnsRef} className="proposal-buttons">
											<button className="yes-btn" onClick={handleAcceptProposal}>
												はい！ 🥰
											</button>
											<button
												ref={noBtnRef}
												className={`no-btn ${noBtnPos ? 'dodging' : ''}`}
												style={
													noBtnPos
														? {
															left: `${noBtnPos.x}px`,
															top: `${noBtnPos.y}px`,
														}
														: undefined
												}
												onMouseEnter={handleDodgeNoButton}
												onClick={handleDodgeNoButton}
												onFocus={handleDodgeNoButton}
											>
												{DODGE_MESSAGES[Math.min(dodgeCount, DODGE_MESSAGES.length - 1)]}
											</button>
										</div>
									</section>
								</>
							)}
						</div>
					</div>
				)}
			</div>

			{/* SURPRISE / CELEBRATION VIEW */}
			{acceptedProposal && (
				<main className="celebration-layout">
					<div className="celebration-header">
						<h1 className="celebration-title">『はい』って言ってくれると信じてた！ 💖</h1>
						<p className="celebration-subtitle">
							宇宙で一番幸せな瞬間です。私たちの素敵な思い出とこれからの夢をここに…
						</p>
					</div>

					{/* Polaroid Deck Fan Out */}
					<div className="polaroids-deck">
						{MEMORY_PHOTOS.map((photo, idx) => (
							<div
								key={idx}
								className="polaroid-card"
								style={{ '--angle': photo.angle } as React.CSSProperties}
							>
								<div className="polaroid-image-container">
									<img src={photo.src} alt={photo.caption} className="polaroid-image" />
								</div>
								<div className="polaroid-caption">{photo.caption}</div>
							</div>
						))}
					</div>

					{/* Reset / Restart letter button */}
					<button className="reset-love-btn" onClick={handleReset}>
						<RotateCcw size={14} style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'middle' }} />
						手紙をもう一度読む
					</button>
				</main>
			)}
		</>
	);
}
