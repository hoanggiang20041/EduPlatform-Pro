import React, { useEffect, useMemo, useState } from 'react';
import { CreditCard, Wallet, ShieldCheck, ArrowLeft, QrCode, Receipt, BadgePercent, UserRound } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { Course, User } from '../types';
import { checkout, getCourses, getMe, getSelectedCourseId } from '../api';
import { showAlert } from '../components/dialogs/DialogProvider';

interface CheckoutProps {
  onNavigate: (page: string) => void;
}

const formatCurrency = (value?: number | null) => `${Number(value || 0).toLocaleString('vi-VN')}đ`;

const Checkout: React.FC<CheckoutProps> = ({ onNavigate }) => {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'momo' | 'qr'>('card');
  const [course, setCourse] = useState<Course | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = async () => {
      try {
        const me = await getMe();
        setUser(me as User);
      } catch {
        setUser(null);
      }

      try {
        const data = await getCourses('All', '');
        const list = data as Course[];
        const selectedId = getSelectedCourseId();
        const selected = list.find((c) => c.id === selectedId) || list[0] || null;
        setCourse(selected);
      } catch {
        setCourse(null);
      }
    };
    load();
  }, []);

  useEffect(() => {
    setFormErrors({});
    setError('');
  }, [paymentMethod]);

  const discountPercent = useMemo(() => {
    if (!course?.originalPrice || !course?.price || Number(course.originalPrice) <= 0) return 0;
    const discount = 100 - Math.round((Number(course.price) / Number(course.originalPrice)) * 100);
    return Math.max(discount, 0);
  }, [course]);

  const savings = useMemo(() => {
    if (!course?.originalPrice || !course?.price) return 0;
    return Math.max(Number(course.originalPrice) - Number(course.price), 0);
  }, [course]);

  const validatePaymentForm = () => {
    const nextErrors: Record<string, string> = {};
    if (!course) nextErrors.course = 'Đã xảy ra lỗi, vui lòng thử lại.';
    if (!user) nextErrors.user = 'Đã xảy ra lỗi, vui lòng thử lại.';

    if (paymentMethod === 'card') {
      const normalizedCardNumber = cardNumber.replace(/\s+/g, '');
      if (!/^\d{16}$/.test(normalizedCardNumber)) nextErrors.cardNumber = 'Đã xảy ra lỗi, vui lòng thử lại.';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry.trim())) nextErrors.expiry = 'Đã xảy ra lỗi, vui lòng thử lại.';
      if (!/^\d{3,4}$/.test(cvc.trim())) nextErrors.cvc = 'Đã xảy ra lỗi, vui lòng thử lại.';
    }

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCheckout = async () => {
    if (!validatePaymentForm() || !course) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const method = paymentMethod === 'card' ? 'CARD' : paymentMethod === 'momo' ? 'MOMO' : 'QR';
      const transaction = await checkout(course.id, method);
      setSuccess('Cập nhật thành công');
      await showAlert({
        title: 'Thanh toán thành công',
        message: `Mã giao dịch: ${transaction.id}\nKhóa học: ${course.title}\nPhương thức: ${method}`,
        tone: 'success',
      });
      onNavigate('student-courses');
    } catch {
      setError('Đã xảy ra lỗi, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#f5f7f8] text-slate-900 dark:bg-[#101922] dark:text-white">
      <Sidebar role="student" activePage="courses" onNavigate={onNavigate} />

      <div className="relative flex h-full flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-20 flex h-16 flex-shrink-0 items-center gap-4 border-b border-gray-200 bg-white/80 px-6 backdrop-blur-md dark:border-dark-border dark:bg-dark-bg/90 md:px-10">
          <button onClick={() => onNavigate('courses')} className="-ml-2 rounded-full p-2 text-slate-500 hover:bg-gray-100 dark:hover:bg-dark-border">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold">Thanh toán khóa học</h1>
        </header>

        <main className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-[1.3fr,0.7fr]">
            <div className="space-y-8">
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-dark-border dark:bg-dark-card">
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                    <UserRound size={22} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Thông tin người học</h2>
                    <p className="mt-1 text-sm text-slate-500">Kiểm tra lại thông tin trước khi hoàn tất thanh toán.</p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Họ và tên</label>
                    <input type="text" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm dark:border-dark-border dark:bg-dark-bg" value={user?.fullName || ''} readOnly />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Email</label>
                    <input type="email" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm dark:border-dark-border dark:bg-dark-bg" value={user?.email || ''} readOnly />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Số điện thoại</label>
                    <input type="tel" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm dark:border-dark-border dark:bg-dark-bg" value={user?.phone || ''} readOnly />
                  </div>
                </div>
                {formErrors.user && <p className="mt-3 text-sm text-red-500">{formErrors.user}</p>}
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-dark-border dark:bg-dark-card">
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-600">
                    <Receipt size={22} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Phương thức thanh toán</h2>
                    <p className="mt-1 text-sm text-slate-500">Chọn cách thanh toán phù hợp nhất với bạn.</p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div onClick={() => setPaymentMethod('card')} className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${paymentMethod === 'card' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-100 hover:border-gray-300 dark:border-dark-border'}`}>
                    <CreditCard size={28} />
                    <p className="mt-3 text-sm font-bold">Thẻ quốc tế</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Visa, MasterCard, JCB</p>
                  </div>
                  <div onClick={() => setPaymentMethod('momo')} className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${paymentMethod === 'momo' ? 'border-[#a50064] bg-[#a50064]/5 text-[#a50064]' : 'border-gray-100 hover:border-gray-300 dark:border-dark-border'}`}>
                    <Wallet size={28} />
                    <p className="mt-3 text-sm font-bold">Ví MoMo</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Quét mã từ ứng dụng MoMo</p>
                  </div>
                  <div onClick={() => setPaymentMethod('qr')} className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${paymentMethod === 'qr' ? 'border-green-500 bg-green-500/5 text-green-500' : 'border-gray-100 hover:border-gray-300 dark:border-dark-border'}`}>
                    <QrCode size={28} />
                    <p className="mt-3 text-sm font-bold">Chuyển khoản QR</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Dùng ứng dụng ngân hàng</p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-gray-100 bg-gray-50 p-5 dark:border-dark-border dark:bg-dark-bg">
                  {paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase text-slate-500">Số thẻ</label>
                        <div className="relative">
                          <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                          <input type="text" value={cardNumber} onChange={(event) => setCardNumber(event.target.value)} placeholder="0000 0000 0000 0000" className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 focus:outline-none focus:ring-1 focus:ring-primary dark:border-dark-border dark:bg-dark-card" />
                        </div>
                        {formErrors.cardNumber && <p className="text-sm text-red-500">{formErrors.cardNumber}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase text-slate-500">Hết hạn</label>
                          <input type="text" value={expiry} onChange={(event) => setExpiry(event.target.value)} placeholder="MM/YY" className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary dark:border-dark-border dark:bg-dark-card" />
                          {formErrors.expiry && <p className="text-sm text-red-500">{formErrors.expiry}</p>}
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase text-slate-500">CVC</label>
                          <input type="text" value={cvc} onChange={(event) => setCvc(event.target.value)} placeholder="123" className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary dark:border-dark-border dark:bg-dark-card" />
                          {formErrors.cvc && <p className="text-sm text-red-500">{formErrors.cvc}</p>}
                        </div>
                      </div>
                    </div>
                  )}
                  {paymentMethod === 'momo' && (
                    <div className="py-4 text-center">
                      <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">Quét mã trong ứng dụng MoMo để hoàn tất thanh toán.</p>
                      <div className="mx-auto mb-2 size-40 rounded-2xl bg-white p-3 shadow-sm">
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=momo_payment" alt="MoMo QR" className="h-full w-full" />
                      </div>
                    </div>
                  )}
                  {paymentMethod === 'qr' && (
                    <div className="py-4 text-center">
                      <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">Quét mã QR bằng ứng dụng ngân hàng để thanh toán.</p>
                      <div className="mx-auto mb-2 size-40 rounded-2xl bg-white p-3 shadow-sm">
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=bank_transfer" alt="Bank QR" className="h-full w-full" />
                      </div>
                      <p className="mt-3 inline-block rounded-xl border border-gray-200 bg-white px-3 py-1 text-xs font-mono dark:border-dark-border dark:bg-dark-card">Nội dung: EDU ORDER 12345</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-dark-border dark:bg-dark-card">
                <div className="flex items-start gap-4">
                  <div className="size-20 rounded-2xl bg-cover bg-center bg-gray-100" style={{ backgroundImage: `url(${course?.thumbnail || 'https://picsum.photos/seed/course/800/450'})` }} />
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-lg font-bold">{course?.title || 'Khóa học'}</h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{course?.instructor || 'Giảng viên'}</p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-gray-50 p-4 dark:bg-dark-bg">
                  <div className="flex items-center gap-2 text-sm text-emerald-600">
                    <BadgePercent size={16} /> Ưu đãi hiện tại
                  </div>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Bạn đang được giảm {discountPercent}% cho khóa học này.</p>
                </div>

                <div className="mt-6 space-y-3 border-y border-gray-100 py-4 dark:border-dark-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Giá gốc</span>
                    <span className="text-slate-400 line-through">{formatCurrency(course?.originalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Giá ưu đãi</span>
                    <span className="font-medium">{formatCurrency(course?.price)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Tiết kiệm</span>
                    <span>{formatCurrency(savings)}</span>
                  </div>
                </div>

                <div className="mb-4 flex items-center justify-between py-4">
                  <span className="font-bold text-lg">Tổng cộng</span>
                  <span className="text-2xl font-bold text-primary">{formatCurrency(course?.price)}</span>
                </div>

                {formErrors.course && <p className="mb-3 text-sm text-red-500">{formErrors.course}</p>}
                {error && <p className="mb-3 text-sm text-red-500">{error}</p>}
                {success && <p className="mb-3 text-sm text-green-600">{success}</p>}

                <div className="space-y-3">
                  <button onClick={handleCheckout} disabled={loading || !course} className="w-full rounded-xl bg-primary py-3.5 font-bold text-white shadow-lg shadow-primary/25 transition-all hover:bg-primary-hover disabled:opacity-60">
                    {loading ? 'Đang xử lý...' : 'Thanh toán ngay'}
                  </button>
                  <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-400">
                    <ShieldCheck size={14} /> Thanh toán an toàn và bảo mật
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Checkout;
