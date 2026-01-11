import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const TestHash = () => {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generateHash = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-auth', {
        body: {
          action: 'generate_hash',
          password: 'HasanMerchant'
        }
      });

      if (error) {
        console.error('Error:', error);
        setResult({ error: error.message });
      } else {
        console.log('Result:', data);
        setResult(data);
      }
    } catch (err: any) {
      console.error('Exception:', err);
      setResult({ error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <Card className="p-6">
        <h1 className="text-2xl font-bold mb-4">BCrypt Hash Generator</h1>
        <p className="mb-4">Generate a bcryptjs hash for "HasanMerchant"</p>
        
        <Button onClick={generateHash} disabled={loading}>
          {loading ? 'Generating...' : 'Generate Hash'}
        </Button>

        {result && (
          <div className="mt-4 p-4 bg-gray-100 rounded">
            <pre className="whitespace-pre-wrap break-all">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </Card>
    </div>
  );
};

export default TestHash;
