
import React, { useState, useCallback } from 'react';
import { FAQ } from '../types';
import Icon from './Icon';

interface FaqUploaderProps {
  faqs: FAQ[];
  onFaqsParsed: (faqs: FAQ[]) => void;
}

const FaqUploader: React.FC<FaqUploaderProps> = ({ faqs, onFaqsParsed }) => {
  const [error, setError] = useState<string | null>(null);

  const parseFaqContent = (content: string): FAQ[] => {
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const parsedFaqs: FAQ[] = [];
    let currentQ: string | null = null;
    let currentA: string = '';

    for (const line of lines) {
      const qMatch = line.match(/^[Qq]:\s*(.*)/);
      const aMatch = line.match(/^[Aa]:\s*(.*)/);

      if (qMatch) {
        if (currentQ && currentA) {
          parsedFaqs.push({ id: `faq-${Date.now()}-${parsedFaqs.length}`, question: currentQ.trim(), answer: currentA.trim() });
        }
        currentQ = qMatch[1];
        currentA = '';
      } else if (aMatch) {
        if (currentQ) {
            currentA = aMatch[1];
        }
      } else if (currentQ) {
        currentA += '\n' + line;
      }
    }
    
    if (currentQ && currentA) {
        parsedFaqs.push({ id: `faq-${Date.now()}-${parsedFaqs.length}`, question: currentQ.trim(), answer: currentA.trim() });
    }

    return parsedFaqs;
  };

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);

    if (file.type !== 'text/plain') {
      setError('Please upload a valid .txt file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        const parsed = parseFaqContent(content);
        if (parsed.length === 0) {
            setError("Could not parse any Q/A pairs. Ensure format is 'Q: question' and 'A: answer'.");
        } else {
            onFaqsParsed(parsed);
        }
      } else {
        setError('File is empty or could not be read.');
      }
    };
    reader.onerror = () => {
        setError('Error reading file.');
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input to allow re-uploading the same file
  }, [onFaqsParsed]);

  return (
    <div className="bg-white p-5 rounded-lg shadow-md h-full flex flex-col">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">Knowledge Base</h3>
      <div className="mb-4">
        <label htmlFor="faq-upload" className="w-full cursor-pointer bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-slate-100 hover:border-slate-400 transition-colors">
            <Icon name="upload" className="h-8 w-8 text-slate-400 mb-2"/>
            <span className="text-sm font-medium text-slate-600">Click to upload .txt file</span>
            <span className="text-xs text-slate-500 mt-1">Format: Q: question A: answer</span>
        </label>
        <input id="faq-upload" type="file" accept=".txt" className="hidden" onChange={handleFileChange} />
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      <div className="flex-grow overflow-y-auto">
        <h4 className="text-md font-semibold text-slate-700 mb-2">Uploaded FAQs ({faqs.length})</h4>
        {faqs.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">No FAQs uploaded yet.</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {faqs.map((faq, index) => (
              <li key={index} className="p-3 bg-slate-50 rounded-md border border-slate-200">
                <p className="font-semibold text-slate-800">{faq.question}</p>
                <p className="text-slate-600 mt-1">{faq.answer}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default FaqUploader;
