const buildProducts = (serverUrl = 'http://localhost:4000') => {
  const img = (n) => `${serverUrl}/images/product_${n}.png`;

  return [
    {
      id: 1,
      name: 'Striped Flutter Sleeve Overlap Collar Peplum Hem Blouse',
      category: 'women',
      image: img(1),
      new_price: 50.0,
      old_price: 80.5,
    },
    {
      id: 2,
      name: 'Striped Flutter Sleeve Overlap Collar Peplum Hem Blouse',
      category: 'women',
      image: img(2),
      new_price: 85.0,
      old_price: 120.5,
    },
    {
      id: 3,
      name: 'Striped Flutter Sleeve Overlap Collar Peplum Hem Blouse',
      category: 'women',
      image: img(3),
      new_price: 60.0,
      old_price: 100.5,
    },
    {
      id: 4,
      name: 'Striped Flutter Sleeve Overlap Collar Peplum Hem Blouse',
      category: 'women',
      image: img(4),
      new_price: 100.0,
      old_price: 150.0,
    },
    ...Array.from({ length: 8 }, (_, idx) => ({
      id: idx + 5,
      name: 'Striped Flutter Sleeve Overlap Collar Peplum Hem Blouse',
      category: 'women',
      image: img(idx + 5),
      new_price: 85.0,
      old_price: 120.5,
    })),
    ...Array.from({ length: 12 }, (_, idx) => ({
      id: idx + 13,
      name: 'Men Green Solid Zippered Full-Zip Slim Fit Bomber Jacket',
      category: 'men',
      image: img(idx + 13),
      new_price: 85.0,
      old_price: 120.5,
    })),
    ...Array.from({ length: 12 }, (_, idx) => ({
      id: idx + 25,
      name: 'Boys Orange Colourblocked Hooded Sweatshirt',
      category: 'kid',
      image: img(idx + 25),
      new_price: 85.0,
      old_price: 120.5,
    })),
  ];
};

module.exports = { buildProducts };
