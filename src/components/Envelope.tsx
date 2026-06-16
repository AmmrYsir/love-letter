import React from 'react';
import { Heart } from 'lucide-react';

interface EnvelopeProps {
  isOpen: boolean;
  onOpen: () => void;
  sender: string;
  recipient: string;
}

export const Envelope: React.FC<EnvelopeProps> = ({
  isOpen,
  onOpen,
  sender,
  recipient,
}) => {
  return (
    <div className={`envelope-container ${isOpen ? 'envelope-is-open' : ''}`}>
      <div className="envelope-wrapper">
        {/* The 3D Envelope */}
        <div className="envelope">
          {/* Top Flap */}
          <div className="envelope-flap"></div>

          {/* Left, Right & Bottom Flaps (CSS Triangles / Polygons) */}
          <div className="envelope-pocket"></div>

          {/* Paper Letter inside (visible during sliding) */}
          <div className="envelope-letter-preview">
            <div className="letter-preview-content">
              <span className="heart-dot">💖</span>
              <span className="preview-line long"></span>
              <span className="preview-line short"></span>
            </div>
          </div>

          {/* Wax Seal - Click to open */}
          {!isOpen && (
            <button
              className="wax-seal"
              onClick={onOpen}
              aria-label="封蝋を壊して手紙を開く"
              title="クリックして封を開ける"
            >
              <div className="wax-seal-outer">
                <div className="wax-seal-inner">
                  <Heart className="seal-heart-icon" fill="currentColor" />
                </div>
              </div>
              <span className="seal-tooltip">開く 💖</span>
            </button>
          )}

          {/* Envelope Address Labels */}
          {!isOpen && (
            <div className="envelope-labels">
              <div className="envelope-recipient">To: {recipient || '私の愛する人'}</div>
              <div className="envelope-postmark">
                <span>愛を込めて</span>
                <div className="postmark-stamps">
                  <span className="stamp">💋</span>
                  <span className="stamp">💌</span>
                </div>
              </div>
              {sender && <div className="envelope-sender">From: {sender}</div>}
            </div>
          )}
        </div>
      </div>
      {!isOpen && (
        <div className="envelope-hint">
          <p>あなた宛てに特別な手紙が届いています…</p>
          <span className="hint-click-prompt">封蝋（ハートの封）をタップして開いてね 💖</span>
        </div>
      )}
    </div>
  );
};
