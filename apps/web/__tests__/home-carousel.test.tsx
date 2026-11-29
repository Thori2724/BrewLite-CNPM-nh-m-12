import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import HomeCarousel from '../app/components/HomeCarousel';
import MenuPage from '../app/page';
import * as api from '../services/api';
import type { Product } from '../services/api';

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

  it('slide 1 và slide 3 có ảnh với alt tiếng Việt, tải ngay ở slide 1 và lazy ở slide sau', () => {
    render(<HomeCarousel products={[]} />);

    const aboutSlide = screen.getByTestId('carousel-slide-about');
    const featuredSlide = screen.getByTestId('carousel-slide-featured');
    const promoSlide = screen.getByTestId('carousel-slide-promo');

    const aboutImg = within(aboutSlide).getByRole('img');
    const promoImg = within(promoSlide).getByRole('img');

    expect(aboutImg.getAttribute('alt')?.trim()).not.toBe('');
    expect(promoImg.getAttribute('alt')?.trim()).not.toBe('');
    expect(aboutImg).toHaveAttribute('loading', 'eager');
    expect(promoImg).toHaveAttribute('loading', 'lazy');
    expect(aboutImg.className).toContain('object-cover');
    expect(promoImg.className).toContain('object-cover');
    expect(aboutImg.getAttribute('src')).not.toBe(promoImg.getAttribute('src'));

    // Danh sách rỗng: slide 2 không hiển thị ảnh món nhưng vẫn giữ chữ và khung thông tin
    expect(within(featuredSlide).queryAllByRole('img')).toHaveLength(0);
    expect(within(featuredSlide).getByText('Những món được yêu thích tại quầy')).toBeInTheDocument();
    expect(within(featuredSlide).getByText('Đa dạng lựa chọn')).toBeInTheDocument();
  });

  it('slide 2 ưu tiên món còn hàng, bỏ qua ảnh rỗng, khác ảnh slide 1 & 3 và không lộ tồn kho', () => {
    const sampleProducts: Product[] = [
      {
        id: 'p-oos',
        name: 'Bạc xỉu tạm hết',
        category: 'COFFEE',
        basePrice: 32000,
        imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=500',
        stock: 0,
      },
      {
        id: 'p-empty-img',
        name: 'Món không ảnh',
        category: 'TEA',
        basePrice: 30000,
        imageUrl: '   ',
        stock: 20,
      },
      {
        id: 'p-1',
        name: 'Cà phê sữa đá',
        category: 'COFFEE',
        basePrice: 29000,
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500',
        stock: 50,
      },
      {
        id: 'p-2',
        name: 'Trà đào cam sả',
        category: 'TEA',
        basePrice: 39000,
        imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500',
        stock: 35,
      },
      {
        id: 'p-3',
        name: 'Trà sữa truyền thống',
        category: 'MILK_TEA',
        basePrice: 35000,
        imageUrl: 'https://images.unsplash.com/photo-1558857563-b371033873b8?w=500',
        stock: 15,
      },
      {
        id: 'p-4',
        name: 'Bánh Croissant',
        category: 'CAKE',
        basePrice: 30000,
        imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500',
        stock: 10,
      },
    ];

    render(<HomeCarousel products={sampleProducts} />);

    const aboutImg = within(screen.getByTestId('carousel-slide-about')).getByRole('img');
    const promoImg = within(screen.getByTestId('carousel-slide-promo')).getByRole('img');
    const featuredSlide = screen.getByTestId('carousel-slide-featured');

    const featuredImgs = within(featuredSlide).getAllByRole('img');
    expect(featuredImgs).toHaveLength(4);
    expect(featuredImgs.map((img) => img.getAttribute('alt'))).toEqual([
      'Món nổi bật: Cà phê sữa đá',
      'Món nổi bật: Trà đào cam sả',
      'Món nổi bật: Trà sữa truyền thống',
      'Món nổi bật: Bánh Croissant',
    ]);

    for (const img of featuredImgs) {
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img.className).toContain('object-cover');
      expect(img.getAttribute('src')).not.toBe(aboutImg.getAttribute('src'));
      expect(img.getAttribute('src')).not.toBe(promoImg.getAttribute('src'));
    }

    expect(within(featuredSlide).queryByText(/tồn kho|còn lại|hết hàng|tạm hết|\b50\b/i)).not.toBeInTheDocument();
    expect(within(featuredSlide).queryByText(/\d+\.?000\s*đ/i)).not.toBeInTheDocument();
  });

  it('ẩn ảnh bị lỗi onError và vẫn giữ nền xanh cùng nội dung chữ', () => {
    const sampleProducts: Product[] = [
      {
        id: 'p-broken',
        name: 'Món ảnh lỗi',
        category: 'COFFEE',
        basePrice: 29000,
        imageUrl: 'https://images.unsplash.com/photo-broken?w=500',
        stock: 10,
      },
    ];

    render(<HomeCarousel products={sampleProducts} />);

    const aboutSlide = screen.getByTestId('carousel-slide-about');
    const aboutImg = within(aboutSlide).getByRole('img');
    fireEvent.error(aboutImg);
    expect(within(aboutSlide).queryByRole('img')).not.toBeInTheDocument();
    expect(aboutSlide.className).toContain('from-kombu');
    expect(within(aboutSlide).getByText('Một ly cà phê, một ngày trọn vẹn')).toBeInTheDocument();

    const featuredSlide = screen.getByTestId('carousel-slide-featured');
    const featuredImg = within(featuredSlide).getByRole('img', { name: 'Món nổi bật: Món ảnh lỗi' });
    fireEvent.error(featuredImg);
    expect(within(featuredSlide).queryByRole('img')).not.toBeInTheDocument();
    expect(within(featuredSlide).getByText('Những món được yêu thích tại quầy')).toBeInTheDocument();
  });

  it('trang chủ truyền danh sách món sẵn có xuống slide 2 mà không gọi thêm API', async () => {
    const menuProducts: Product[] = [
      {
        id: 'm-1',
        name: 'Cà phê sữa đá',
        category: 'COFFEE',
        basePrice: 29000,
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500',
        stock: 12,
      },
      {
        id: 'm-2',
        name: 'Trà đào cam sả',
        category: 'TEA',
        basePrice: 39000,
        imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500',
        stock: 8,
      },
      {
        id: 'm-3',
        name: 'Bánh Croissant',
        category: 'CAKE',
        basePrice: 30000,
        imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500',
        stock: 5,
      },
    ];
    vi.mocked(api.getProducts).mockResolvedValue(menuProducts);

    render(<MenuPage />);

    const featuredSlide = screen.getByTestId('carousel-slide-featured');
    await waitFor(() => {
      expect(within(featuredSlide).getAllByRole('img')).toHaveLength(3);
    });
    expect(api.getProducts).toHaveBeenCalledTimes(1);
    expect(within(featuredSlide).getByAltText('Món nổi bật: Cà phê sữa đá')).toBeInTheDocument();
    expect(within(featuredSlide).getByAltText('Món nổi bật: Trà đào cam sả')).toBeInTheDocument();
    expect(within(featuredSlide).getByAltText('Món nổi bật: Bánh Croissant')).toBeInTheDocument();
  });
});
