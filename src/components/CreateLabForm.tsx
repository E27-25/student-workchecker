'use client';

import { useState, useRef } from 'react';
import { createLab } from '@/app/actions/admin';
import { FiPlus } from 'react-icons/fi';
import { useRouter } from 'next/navigation';

export default function CreateLabForm() {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    await createLab(formData);
    formRef.current?.reset();
    setLoading(false);
    router.refresh();
  };

  return (
    <form ref={formRef} action={handleSubmit} className="flex gap-4 items-end">
      <div className="input-group" style={{ marginBottom: 0, flex: 1 }}>
        <label htmlFor="name">Lab Name</label>
        <input type="text" id="name" name="name" className="input-field" placeholder="e.g. Week 1: K-Means Clustering" required />
      </div>
      <button type="submit" className="btn btn-primary h-full" disabled={loading}>
        <FiPlus style={{ marginRight: '8px' }}/> {loading ? 'Adding...' : 'Add Lab'}
      </button>
    </form>
  );
}
