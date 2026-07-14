"use client";

import { useSession, signOut } from 'next-auth/react';
import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState('students');
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'students' && session?.user && (session.user as any).role === 'admin') {
      fetchStudents();
    }
  }, [activeTab, session]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/students');
      const data = await res.json();
      if (res.ok) {
        setStudents(data.students);
      }
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const handleAllocateCertificate = async (studentId: string, courseId: string) => {
    if (!confirm('Allocate certificate and send email?')) return;
    try {
      const res = await fetch('/api/admin/allocate-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, courseId })
      });
      if (res.ok) {
        alert('Certificate generated and email sent!');
        fetchStudents();
      } else {
        const data = await res.json();
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Network error occurred.');
    }
  };

  const downloadCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Email,Phone,Course,Status,Has Certificate\n";
    
    students.forEach(student => {
      if (student.enrollments.length === 0) {
        csvContent += `"${student.name}","${student.email}","${student.phone}","None","N/A","N/A"\n`;
      } else {
        student.enrollments.forEach((e: any) => {
          csvContent += `"${student.name}","${student.email}","${student.phone}","${e.courseId.name}","${e.status}","${e.hasCertificate ? 'Yes' : 'No'}"\n`;
        });
      }
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "students.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (status === 'loading') {
    return <div className="container section text-center">Loading...</div>;
  }

  if (!session || (session.user as any)?.role !== 'admin') {
    return <div className="container section text-center">Access Denied. Admins only.</div>;
  }

  return (
    <div className="container section">
      <div className="flex items-center justify-between mb-8">
        <h1 style={{ fontSize: '2.5rem' }}>Admin Dashboard</h1>
        <button onClick={() => signOut({ callbackUrl: '/' })} className="btn btn-outline">Logout</button>
      </div>

      <div className="grid grid-cols-4 gap-8">
        {/* Sidebar Nav */}
        <div className="card flex flex-col gap-2" style={{ padding: '1rem', height: 'fit-content' }}>
          <button 
            className={`btn ${activeTab === 'students' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('students')}
            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
          >
            Students Directory
          </button>
          <button 
            className={`btn ${activeTab === 'courses' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('courses')}
            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
          >
            Courses Management
          </button>
          <button 
            className={`btn ${activeTab === 'exams' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('exams')}
            style={{ textAlign: 'left', justifyContent: 'flex-start' }}
          >
            Exam Builder
          </button>
        </div>

        {/* Main Content Area */}
        <div className="card" style={{ gridColumn: 'span 3' }}>
          {activeTab === 'students' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 style={{ fontSize: '1.5rem' }}>Students Directory</h2>
                <button onClick={downloadCSV} className="btn btn-outline btn-sm">Download CSV</button>
              </div>
              
              {loading ? <p>Loading students...</p> : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                        <th style={{ padding: '0.5rem' }}>Student Name</th>
                        <th style={{ padding: '0.5rem' }}>Contact</th>
                        <th style={{ padding: '0.5rem' }}>Enrolled Courses</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => (
                        <tr key={student._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '0.5rem', verticalAlign: 'top' }}>
                            <strong>{student.name}</strong><br />
                          </td>
                          <td style={{ padding: '0.5rem', verticalAlign: 'top' }}>
                            <span style={{ fontSize: '0.9rem' }}>{student.email}</span><br />
                            <span style={{ fontSize: '0.9rem' }}>{student.phone}</span>
                          </td>
                          <td style={{ padding: '0.5rem', verticalAlign: 'top' }}>
                            {student.enrollments.length === 0 ? <span style={{ color: 'var(--text-muted)' }}>None</span> : (
                              <ul style={{ listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {student.enrollments.map((e: any) => (
                                  <li key={e._id} style={{ border: '1px solid var(--border-color)', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
                                    <strong>{e.courseId.name}</strong> <br/>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Status: {e.status}</span>
                                    
                                    <div className="mt-2">
                                      {e.hasCertificate ? (
                                        <span style={{ color: 'green', fontSize: '0.8rem', fontWeight: 'bold' }}>✓ Certificate Allocated</span>
                                      ) : (
                                        <button 
                                          onClick={() => handleAllocateCertificate(student._id, e.courseId._id)}
                                          className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                                        >
                                          Allocate Certificate
                                        </button>
                                      )}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'courses' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 style={{ fontSize: '1.5rem' }}>Courses Management</h2>
              </div>
              <p style={{ color: 'var(--text-muted)' }}>Use the database seeding endpoint to manage courses initially, or connect to a CMS.</p>
            </div>
          )}

          {activeTab === 'exams' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 style={{ fontSize: '1.5rem' }}>Exam Builder</h2>
              </div>
              <p style={{ color: 'var(--text-muted)' }}>Exam creation module (backend API implemented).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
