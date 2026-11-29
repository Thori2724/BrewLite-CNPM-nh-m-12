import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import HomeCarousel from '../app/components/HomeCarousel';
import MenuPage from '../app/page';
import * as api from '../services/api';

vi.mock('../services/api', async () => {
  const actual = await vi.importActual<typeof import('../services/api')>('../services/api');
  return {
    ...actual,
    getProducts: vi.fn(),
  };
});

describe('HomeCarousel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hiển thị đủ 3 slide đồng bộ màu xanh đậm với CSS scroll-snap, slide 1 mang nội dung Hero và có mã BREW10', () => {
    render(<HomeCarousel />);

    const slides = screen.getAllByRole('article');
    expect(slides).toHaveLength(3);

    // Slide 1: dùng nội dung của Hero cũ (nhãn, tiêu đề, mô tả)
    const aboutSlide = screen.getByTestId('carousel-slide-about');
    expect(within(aboutSlide).getByText('THỰC ĐƠN BREWLITE')).toBeInTheDocument();
    expect(
      within(aboutSlide).getByRole('heading', { name: 'Một ly cà phê, một ngày trọn vẹn' })
    ).toBeInTheDocument();
    expect(
      within(aboutSlide).getByText(/Tuyển chọn các món cà phê, trà và bánh/i)
    ).toBeInTheDocument();

    // Slide 2: món nổi bật trong menu, không hiện giá hay tồn kho/còn-hết
    const featuredSlide = screen.getByTestId('carousel-slide-featured');
    expect(within(featuredSlide).getByText(/Cà phê sữa đá/)).toBeInTheDocument();
    expect(within(featuredSlide).getByText(/Trà đào cam sả/)).toBeInTheDocument();
    expect(within(featuredSlide).queryByText(/tồn kho|còn lại|hết hàng|tạm hết/i)).not.toBeInTheDocument();
    expect(within(featuredSlide).queryByText(/\d+\.?000\s*đ/i)).not.toBeInTheDocument();

    // Slide 3: khuyến mãi BREW10, chỉ thông tin không có nút gọi API
    const promoSlide = screen.getByTestId('carousel-slide-promo');
    expect(within(promoSlide).getByText('BREW10')).toBeInTheDocument();
    expect(within(promoSlide).getByText(/10%, tối đa 15\.000đ/i)).toBeInTheDocument();
    expect(within(promoSlide).queryByRole('button')).not.toBeInTheDocument();

    // Cả 3 slide dùng chung nền xanh đậm, chữ sáng và CSS scroll-snap
    for (const slide of slides) {
      expect(slide.className).toContain('from-kombu');
      expect(slide.className).toContain('text-bone');
      expect(slide.className).not.toContain('from-cream');
      expect(slide.className).toContain('snap-start');
    }

    const track = aboutSlide.parentElement;
    expect(track?.className).toContain('snap-x');
    expect(track?.className).toContain('snap-mandatory');
  });

  it('chuyển slide khi bấm nút trái/phải và chấm tròn với aria-label tiếng Việt', async () => {
    const user = userEvent.setup();
    render(<HomeCarousel />);

    const dot1 = screen.getByRole('button', { name: 'Chuyển đến slide 1' });
    const dot2 = screen.getByRole('button', { name: 'Chuyển đến slide 2' });
    const dot3 = screen.getByRole('button', { name: 'Chuyển đến slide 3' });
    const prevBtn = screen.getByRole('button', { name: 'Slide trước' });
    const nextBtn = screen.getByRole('button', { name: 'Slide tiếp theo' });

    expect(dot1).toHaveAttribute('aria-current', 'true');

    await user.click(nextBtn);
    expect(dot2).toHaveAttribute('aria-current', 'true');
    expect(dot1).not.toHaveAttribute('aria-current');

    await user.click(dot3);
    expect(dot3).toHaveAttribute('aria-current', 'true');

    await user.click(prevBtn);
    expect(dot2).toHaveAttribute('aria-current', 'true');
  });

  it('trang chủ đưa carousel lên đầu trang, không còn khối Hero riêng và có tiêu đề Thực đơn trên thanh lọc', async () => {
    vi.mocked(api.getProducts).mockResolvedValue([]);

    const { container } = render(<MenuPage />);

    await waitFor(() => {
      expect(screen.getByText('Không tìm thấy món phù hợp')).toBeInTheDocument();
    });

    // Chỉ còn duy nhất một tiêu đề "Một ly cà phê, một ngày trọn vẹn" và nằm trong slide 1 của carousel
    const heroTitles = screen.getAllByText('Một ly cà phê, một ngày trọn vẹn');
    expect(heroTitles).toHaveLength(1);
    const aboutSlide = screen.getByTestId('carousel-slide-about');
    expect(aboutSlide).toContainElement(heroTitles[0]);

    // Carousel là phần tử đầu tiên của trang chủ (không còn khối Hero riêng phía trên)
    const carouselSection = screen.getByRole('region', { name: 'Thông tin nổi bật BrewLite' });
    expect(container.firstElementChild?.firstElementChild).toBe(carouselSection);

    // Có dòng tiêu đề nhỏ "Thực đơn" nằm ngay phía trên thanh lọc danh mục
    const menuHeading = screen.getByRole('heading', { name: 'Thực đơn' });
    const filterBar = screen.getByLabelText('Lọc theo danh mục');
    expect(
      menuHeading.compareDocumentPosition(filterBar) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });
});
