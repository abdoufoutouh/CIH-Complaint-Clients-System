import { useNavigate } from 'react-router-dom';
import googleLogo from '../../../../assets/google.png';
import facebookLogo from '../../../../assets/img.png';
import appleLogo from '../../../../assets/apple.png';

export default function SignupForm() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center w-full">
      <h1 className="text-xl md:text-2xl font-bold text-white mb-1 mt-1 drop-shadow">Sign up</h1>
      <form className="w-full flex flex-col gap-1.5 md:gap-2.5">
        <div className="flex gap-1.5 md:gap-2.5">
          <div className="flex-1">
            <label className="block text-xs md:text-sm font-medium text-white mb-0.5">First Name</label>
            <input type="text" className="w-full px-2 md:px-2.5 py-1 md:py-1.5 border border-gray-200 bg-white/80 text-black placeholder-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 text-xs md:text-sm transition" placeholder="XXXXXX" />
          </div>
          <div className="flex-1">
            <label className="block text-xs md:text-sm font-medium text-white mb-0.5">Last Name</label>
            <input type="text" className="w-full px-2 md:px-2.5 py-1 md:py-1.5 border border-gray-200 bg-white/80 text-black placeholder-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 text-xs md:text-sm transition" placeholder="XXXXXX" />
          </div>
        </div>
        <div>
          <label className="block text-xs md:text-sm font-medium text-white mb-0.5">Email Address</label>
          <input type="email" className="w-full px-2 md:px-2.5 py-1 md:py-1.5 border border-gray-200 bg-white/80 text-black placeholder-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 text-xs md:text-sm transition" placeholder="votre.email@example.com" />
        </div>
        <div>
          <label className="block text-xs md:text-sm font-medium text-white mb-0.5">Password</label>
          <input type="password" className="w-full px-2 md:px-2.5 py-1 md:py-1.5 border border-gray-200 bg-white/80 text-black placeholder-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 text-xs md:text-sm transition" placeholder="Enter password here" />
        </div>
        <div>
          <label className="block text-xs md:text-sm font-medium text-white mb-0.5">Confirm Password</label>
          <input type="password" className="w-full px-2 md:px-2.5 py-1 md:py-1.5 border border-gray-200 bg-white/80 text-black placeholder-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 text-xs md:text-sm transition" placeholder="Confirm your password here" />
        </div>
        <div className="flex items-center gap-2 text-xs mt-0.5 mb-1 text-white">
          <input type="checkbox" className="accent-blue-400" />
          <span>I agree to Terms of Service & Privacy Policy</span>
        </div>
        <button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-1.5 md:py-2 rounded transition text-xs md:text-sm shadow-md">Create Account</button>
        <div className="flex items-center my-1.5 md:my-2.5">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="mx-2 text-gray-200 text-xs">Or with</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
        <div className="flex gap-1.5 md:gap-2.5 justify-center mb-1.5">
          <button type="button" className="flex items-center gap-2 px-2 md:px-2.5 py-1 md:py-1.5 border border-gray-200 bg-white/80 text-black rounded hover:bg-white transition text-xs md:text-sm shadow-sm">
            <img src={googleLogo} alt="Google" className="w-5 h-5" /> Google
          </button>
          <button type="button" className="flex items-center gap-2 px-2 md:px-2.5 py-1 md:py-1.5 border border-gray-200 bg-white/80 text-black rounded hover:bg-white transition text-xs md:text-sm shadow-sm">
            <img src={facebookLogo} alt="Facebook" className="w-5 h-5" /> Facebook
          </button>
          <button type="button" className="flex items-center gap-2 px-2 md:px-2.5 py-1 md:py-1.5 border border-gray-200 bg-white/80 text-black rounded hover:bg-white transition text-xs md:text-sm shadow-sm">
            <img src={appleLogo} alt="Apple" className="w-5 h-5" /> Apple
          </button>
        </div>
      </form>
      <div className="mt-1.5 text-center text-xs md:text-sm text-white">
        Already have an account?{' '}
        <span className="font-semibold cursor-pointer text-white underline" onClick={() => navigate('/login')}>Log in</span>
      </div>
    </div>
  );
} 