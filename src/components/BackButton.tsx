import { useNavigate } from 'react-router-dom'

/** BackButton はホーム画面への戻るボタンを表示します */
export function BackButton() {
  const navigate = useNavigate()
  return (
    <button
      onClick={() => navigate('/home')}
      className="op-back-btn"
    >
      <svg width="8" height="10" viewBox="0 0 6 8" fill="none">
        <path d="M5 1L1 4L5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      HOME
    </button>
  )
}
