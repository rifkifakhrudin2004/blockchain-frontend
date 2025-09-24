import Link from 'next/link';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex justify-center space-x-6 md:order-2">
            <Link href="/about" className="text-gray-400 hover:text-gray-500">
              <span className="text-sm">About</span>
            </Link>
            <Link href="/privacy" className="text-gray-400 hover:text-gray-500">
              <span className="text-sm">Privacy Policy</span>
            </Link>
            <Link href="/terms" className="text-gray-400 hover:text-gray-500">
              <span className="text-sm">Terms of Service</span>
            </Link>
            <Link href="/contact" className="text-gray-400 hover:text-gray-500">
              <span className="text-sm">Contact</span>
            </Link>
          </div>
          <div className="mt-8 md:mt-0 md:order-1">
            <div className="flex items-center">
              <div className="text-center md:text-left">
                <p className="text-sm text-gray-500">
                  &copy; {currentYear} Blockchain Investment Platform. All rights reserved.
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Built with Next.js and TypeScript
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="text-center">
            <p className="text-xs text-gray-400">
              This platform facilitates blockchain-based investment opportunities. 
              Please ensure you understand the risks before investing.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;