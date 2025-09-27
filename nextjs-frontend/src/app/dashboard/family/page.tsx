"use client";

import { useState, useEffect } from 'react';

export default function FamilyPage() {
  const [familyMembers, setFamilyMembers] = useState([
    {
      id: 1,
      name: 'احمد محمدی',
      last_name: 'احمدی',
      father_name: 'محمد',
      relationship: 'پدر',
      phone: '09123456789',
      email: 'ahmad@example.com',
      status: 'فعال'
    },
    {
      id: 2,
      name: 'فاطمه محمدی',
      last_name: 'احمدی',
      father_name: 'محمد',
      relationship: 'مادر',
      phone: '09123456790',
      email: 'fateme@example.com',
      status: 'فعال'
    },
    {
      id: 3,
      name: 'علی محمدی',
      last_name: 'احمدی',
      father_name: 'احمد',
      relationship: 'پسر',
      phone: '09123456791',
      email: 'ali@example.com',
      status: 'فعال'
    },
    {
      id: 4,
      name: 'زهرا محمدی',
      last_name: 'احمدی',
      father_name: 'احمد',
      relationship: 'دختر',
      phone: '09123456792',
      email: 'zahra@example.com',
      status: 'غیرفعال'
    }
  ]);

  const [loading, setLoading] = useState(false);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">خانواده</h1>
        <p className="mt-1 text-sm text-gray-600">مدیریت اعضای خانواده و روابط خانوادگی</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="rounded-xl border p-6 bg-white">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">اعضای خانواده</h2>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
              افزودن عضو جدید
            </button>
          </div>
          
          {/* Family Members Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-right py-3 px-4 font-medium text-gray-700">نام</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">نام خانوادگی</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">نام پدر</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">نسبت</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">تلفن</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">ایمیل</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">وضعیت</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {familyMembers.map((member) => (
                  <tr key={member.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900">{member.name}</td>
                    <td className="py-3 px-4 text-gray-600">{member.last_name}</td>
                    <td className="py-3 px-4 text-gray-600">{member.father_name}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {member.relationship}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{member.phone}</td>
                    <td className="py-3 px-4 text-gray-600">{member.email}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        member.status === 'فعال' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <button className="text-indigo-600 hover:text-indigo-900 text-sm">
                          ویرایش
                        </button>
                        <button className="text-red-600 hover:text-red-900 text-sm">
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border p-6 bg-white">
          <h2 className="text-lg font-semibold mb-4">درخت خانواده</h2>
          <div className="text-center py-8 text-gray-500">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <p>درخت خانواده در حال ساخت است</p>
          </div>
        </div>
      </div>
    </div>
  );
}
