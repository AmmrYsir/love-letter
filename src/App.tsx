import { useState, useEffect, useRef } from 'react';
import { FloatingHearts } from './components/FloatingHearts';
import { MusicPlayer } from './components/MusicPlayer';
import { Envelope } from './components/Envelope';
import { Edit2, X, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

const PRESET_PARAGRAPHS = [
	"Every single day I spend with you, I find myself falling for you just a little bit more. Your smile lights up my world in ways I never knew were possible, and your laughter is my absolute favorite sound.",
	"You are my confidant, my greatest joy, and my safest harbor. Thank you for being the wonderful person that you are, and for filling my life with so much happiness, warmth, and magic.",
	"I wanted to write you this little letter to remind you of how much you truly mean to me, and to ask you a very special question..."
];

const DODGE_MESSAGES = [
	"No",
	"Are you sure? 🥺",
	"Think again! 💖",
	"Please? 🌹",
	"No way!",
	"Try clicking this! 😜",
	"Error: Option locked 🔒",
	"Nice try! ✨",
	"Choose YES! 💕"
];

export default function App() {
	// Navigation / UI States
	const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
	const [showLetterScreen, setShowLetterScreen] = useState(false);
	const [acceptedProposal, setAcceptedProposal] = useState(false);

	// Animation timing for letter text
	const [activeParagraphs, setActiveParagraphs] = useState<number[]>([]);

	// Customization States
	const [sender, setSender] = useState('Your Admirer');
	const [recipient, setRecipient] = useState('My Beloved');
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

		// Calculate a random coordinate on the screen
		// Keep padding so the button doesn't fly off the screen
		const padding = 80;
		const maxX = window.innerWidth - 180;
		const maxY = window.innerHeight - 80;

		const randomX = Math.max(padding, Math.random() * maxX);
		const randomY = Math.max(padding, Math.random() * maxY);

		setNoBtnPos({ x: randomX, y: randomY });

		// Trigger a mini sparkle confetti at the mouse pointer as a visual feedback
		confetti({
			particleCount: 5,
			angle: Math.random() * 360,
			spread: 50,
			origin: noBtnPos
				? { x: noBtnPos.x / window.innerWidth, y: noBtnPos.y / window.innerHeight }
				: undefined,
			colors: ['#ff4d6d', '#ff758f', '#f4d068']
		});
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
			// since particles fall down, animate a bit higher than they started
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
							aria-label="Close letter"
							title="Close Letter"
						>
							<X size={20} />
						</button>

						{/* Customization Toggle Button */}
						{!isEditing && (
							<button
								className="customization-toggle"
								onClick={handleOpenCustomizer}
								aria-label="Edit letter contents"
								title="Customize Letter text"
							>
								<Edit2 size={16} />
							</button>
						)}

						<div className="letter-scroll-body">
							{isEditing ? (
								/* EDITING VIEW */
								<div className="letter-editor-container">
									<h3 className="editor-title">Customize Your Love Letter</h3>

									<div className="editor-group">
										<label htmlFor="edit-recipient">To (Recipient Name):</label>
										<input
											id="edit-recipient"
											type="text"
											className="editor-input"
											value={tempRecipient}
											onChange={(e) => setTempRecipient(e.target.value)}
										/>
									</div>

									<div className="editor-group">
										<label htmlFor="edit-sender">From (Sender Name):</label>
										<input
											id="edit-sender"
											type="text"
											className="editor-input"
											value={tempSender}
											onChange={(e) => setTempSender(e.target.value)}
										/>
									</div>

									<div className="editor-group">
										<label htmlFor="edit-content">Letter Content (Use double blank lines to separate paragraphs):</label>
										<textarea
											id="edit-content"
											className="editor-textarea"
											value={tempParagraphs}
											onChange={(e) => setTempParagraphs(e.target.value)}
										/>
									</div>

									<div className="editor-actions">
										<button className="editor-btn cancel" onClick={() => setIsEditing(false)}>
											Cancel
										</button>
										<button className="editor-btn save" onClick={handleSaveCustomization}>
											Save Changes
										</button>
									</div>
								</div>
							) : (
								/* READING VIEW */
								<>
									<header className="letter-header">
										<h2 className="letter-salutation">Dearest {recipient},</h2>
										<div className="letter-date">
											{new Date().toLocaleDateString('en-US', {
												month: 'long',
												day: 'numeric',
												year: 'numeric',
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
										<div className="valediction-closing">Yours always,</div>
										<div className="valediction-signature">{sender}</div>
									</footer>

									{/* PROPOSAL QUESTION BLOCK */}
									<section className={`love-proposal-container ${activeParagraphs.includes(paragraphs.length) ? 'animate-in' : ''}`}>
										<h3 className="proposal-title">Will you be my Valentine? 💖</h3>
										<div className="proposal-buttons">
											<button className="yes-btn" onClick={handleAcceptProposal}>
												YES! 🥰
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
						<h1 className="celebration-title">I knew you'd say Yes! 💖</h1>
						<p className="celebration-subtitle">
							You've made me the happiest person in the universe. Here are some of our special dreams...
						</p>
					</div>

					{/* Polaroid Deck Fan Out */}
					<div className="polaroids-deck">
						{/* Polaroid 1 */}
						<div className="polaroid-card" style={{ '--angle': '-8deg' } as React.CSSProperties}>
							<div className="polaroid-image-placeholder">
								<div className="starry-sky-art">
									<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
										<circle cx="50" cy="50" r="3" fill="#FFF" opacity="0.8" />
										<circle cx="20" cy="30" r="2" fill="#FFF" opacity="0.6" />
										<circle cx="80" cy="25" r="1.5" fill="#FFF" opacity="0.7" />
										<circle cx="75" cy="70" r="2.5" fill="#FFF" opacity="0.5" />
										<circle cx="30" cy="80" r="2" fill="#FFF" opacity="0.9" />
										{/* Glowing Crescent Moon */}
										<path d="M55 25C43.9543 25 35 33.9543 35 45C35 56.0457 43.9543 65 55 65C58.8354 65 62.4068 63.9231 65.4382 62.0618C57.426 61.2721 51 54.4984 51 46C51 37.0398 58.1158 29.8058 66.8621 29.083C63.5599 26.5165 59.458 25 55 25Z" fill="#F4D068" filter="drop-shadow(0 0 6px rgba(244,208,104,0.6))" />
										{/* Constellation Sparkles */}
										<path d="M22 65L24 67L22 69L20 67L22 65Z" fill="#FF758F" />
										<path d="M78 45L79.5 46.5L78 48L76.5 46.5L78 45Z" fill="#FF758F" />
									</svg>
								</div>
							</div>
							<div className="polaroid-caption">Under the Stars 🌟</div>
						</div>

						{/* Polaroid 2 */}
						<div className="polaroid-card" style={{ '--angle': '-2deg' } as React.CSSProperties}>
							<div className="polaroid-image-placeholder">
								<div className="infinity-loop-art">
									<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
										{/* Infinity Path */}
										<path d="M25 50C25 61.0457 33.9543 70 45 70C50.5 70 54.5 65 58 60L72 40C75.5 35 79.5 30 85 30C96.0457 30 105 38.9543 105 50C105 61.0457 96.0457 70 85 70C79.5 70 75.5 65 72 60L58 40C54.5 35 50.5 30 45 30C33.9543 30 25 38.9543 25 50Z"
											fill="none"
											stroke="#FF4D6D"
											strokeWidth="6"
											strokeLinecap="round"
											filter="drop-shadow(0 0 6px rgba(255,77,109,0.7))"
											transform="translate(-15, 0)"
										/>
										{/* Floating Hearts inside loop */}
										<path d="M30 48C30 45 32 43 34 43C36 43 37 45 37 45C37 45 38 43 40 43C42 43 44 45 44 48C44 51 37 56 37 56C37 56 30 51 30 48Z" fill="#FFF0F3" />
										<path d="M60 48C60 45 62 43 64 43C66 43 67 45 67 45C67 45 68 43 70 43C72 43 74 45 74 48C74 51 67 56 67 56C67 56 60 51 60 48Z" fill="#FFF0F3" />
									</svg>
								</div>
							</div>
							<div className="polaroid-caption">Infinite Love ♾️</div>
						</div>

						{/* Polaroid 3 */}
						<div className="polaroid-card" style={{ '--angle': '5deg' } as React.CSSProperties}>
							<div className="polaroid-image-placeholder">
								<div className="coffee-heart-art">
									<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
										{/* Left Cup */}
										<path d="M28 50C28 62 38 62 38 62C38 62 48 62 48 50H28Z" fill="#8A7A72" />
										<path d="M28 50C26 50 22 52 22 56C22 60 26 60 28 60" stroke="#8A7A72" strokeWidth="3" strokeLinecap="round" />
										{/* Right Cup */}
										<path d="M52 50C52 62 62 62 62 62C62 62 72 62 72 50H52Z" fill="#FF758F" />
										<path d="M72 50C74 50 78 52 78 56C78 60 74 60 72 60" stroke="#FF758F" strokeWidth="3" strokeLinecap="round" />
										{/* Steam meeting as Heart */}
										<path d="M38 42C38 35 43 32 46 26" stroke="#8A7A72" strokeWidth="2.5" strokeLinecap="round" />
										<path d="M62 42C62 35 57 32 54 26" stroke="#FF758F" strokeWidth="2.5" strokeLinecap="round" />
										<path d="M50 25C50 21 46 17 42 17C38 17 38 21 38 21C38 21 38 17 34 17C30 17 26 21 26 25C26 31 38 39 38 39C38 39 50 31 50 25Z"
											fill="#FF4D6D"
											transform="scale(0.3) translate(125, 45)"
											filter="drop-shadow(0 1.5px 3px rgba(255,77,109,0.3))"
										/>
									</svg>
								</div>
							</div>
							<div className="polaroid-caption">Sweet Moments ☕</div>
						</div>

						{/* Polaroid 4 */}
						<div className="polaroid-card" style={{ '--angle': '10deg' } as React.CSSProperties}>
							<div className="polaroid-image-placeholder">
								<div className="journey-art">
									<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
										{/* Sunset sky with gradient background in journey-art div, let's draw SVG sun */}
										<circle cx="50" cy="65" r="28" fill="#FF758F" opacity="0.6" />
										<circle cx="50" cy="65" r="20" fill="#F4D068" />
										{/* Horizon Road */}
										<rect x="0" y="65" width="100" height="35" fill="#590d22" />
										<path d="M50 65L20 100H80L50 65Z" fill="#2e0811" />
										<line x1="50" y1="65" x2="50" y2="100" stroke="#F4D068" strokeWidth="2" strokeDasharray="4 4" />
										{/* Heart Clouds */}
										<path d="M20 40C18 40 16.5 41 16.5 42C16.5 42 15 41 13.5 41C11 41 9 43 9 45.5C9 48.5 16.5 53 16.5 53C16.5 53 24 48.5 24 45.5C24 43 22 41 20 41Z" fill="#FFF" opacity="0.8" />
										{/* Little Red Car */}
										<rect x="42" y="76" width="16" height="8" rx="2" fill="#D81B60" />
										<rect x="44" y="71" width="12" height="6" rx="1.5" fill="#800f2f" />
										<circle cx="45" cy="84" r="2" fill="#111" />
										<circle cx="55" cy="84" r="2" fill="#111" />
									</svg>
								</div>
							</div>
							<div className="polaroid-caption">Our Journey 🚗</div>
						</div>
					</div>

					{/* Reset / Restart letter button */}
					<button className="reset-love-btn" onClick={handleReset}>
						<RotateCcw size={14} style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'middle' }} />
						Read Letter Again
					</button>
				</main>
			)}
		</>
	);
}
