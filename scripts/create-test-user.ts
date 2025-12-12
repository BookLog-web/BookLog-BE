import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Creating test user...\n');

  // Create test user
  const user = await prisma.user.create({
    data: {
      email: 'test@booklog.com',
      nickname: 'Alex',
      avatar:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCql8H1vV-o22Xcq1NKm3m7N2EAON8fIVEVn7OFzY_kz_Kg-eUlrGm-bCdwA6vz8ag0YSxEc6rMcLBFvqKpiIjeu3SJHx13lNr7RLlX5ee16-JQVAfJ881z4M_aK9_LWP9FFwTN_eDbTp7-K3KiL8MXoaLdIsW1an0rheWEd_Xyf1_GIB05TnmLG_rAsoZYJSlnultOajkqqkCNgqv1ZN4bBDWp4PiuKcrYEtoCoV2H0CWP2eb6c2OgDYCS0tFyOM3uUc0ZrLAzX-d4',
    },
  });

  console.log('✅ Test user created:');
  console.log(`   ID: ${user.id}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Nickname: ${user.nickname}\n`);

  console.log('📝 Copy this User ID to your frontend .env.local file:');
  console.log(`   NEXT_PUBLIC_TEMP_USER_ID=${user.id}\n`);

  // Create some test books
  console.log('📚 Creating test books...\n');

  const books = await Promise.all([
    prisma.book.create({
      data: {
        title: 'The Midnight Library',
        author: 'Matt Haig',
        cover_url:
          'https://lh3.googleusercontent.com/aida-public/AB6AXuA7pDg1U8HRHe7yuy24U8uL0JYWWqOPPPy6Mp3FOKK5HQc4kF6qRvNUMC1e5YT8N2ogWeh-9lyhDUS8MyTxsztnDQcqprzqdRtxkbh3Deruuvi5gb0ox8e8YD4d1ENrjHVdAceRFnZyRDFSeFDmzVr2-TDL300TmYH7NuAeQB6VsaURYu2GHiN_2Jhu_2RYMSki4urgTPiwf1hHqahKTIV2dxGae-xoGyjgu0WLOm2YcqMKo7ga48a1FGf7R7Z2GmP-k2KaEVjctfmz',
      },
    }),
    prisma.book.create({
      data: {
        title: 'Dune',
        author: 'Frank Herbert',
        cover_url:
          'https://lh3.googleusercontent.com/aida-public/AB6AXuCNzaXSYKzNWGabEFiszsPFP58hIhL3d_rGp7lqwbwzmieFY_yk67iLKV2I6NfMdIpugGINFJj0g_h-2q-or7AjiAm9xr2HjcPW6_fpiQoDefuC_9iJnARi5IeKX-Q5zjXx-It9DOHyUyJa5gywwppE_SpzwPBO9KJ8pCDtEie7kFGCM6Hlru1KQvMQ5NxszNxpLa7P8SaW9MYdS1SwudmAOFtwPIelAmvK8pIGWm-GFXpyNsjUWLsRayINbMYtIM4VuFVs81gCHFa8',
      },
    }),
    prisma.book.create({
      data: {
        title: 'Project Hail Mary',
        author: 'Andy Weir',
        cover_url:
          'https://lh3.googleusercontent.com/aida-public/AB6AXuCFropDn5QaeANxQ4F2TNtS-19c86XoxiZxVreZliAsoRJN5KaEWW3T_oXnp_LOJOPxx357cep8Bn-WIzJJLG3xxPCd0v4xJ1nvrXqfPINDoEoXxQKg2Gz-ps6l-axaDmC0RxAfOMW3d-AIRdUXnYvIAaULYdjtzKKVljpqM1ZghPa_WEGVfs2E7qYnJLa0Q8PEBbuIhGHr3DEhL8zGsSVh6r5RlMqdaUjR9jeauI2FP25FufdpnhA746TYiPHWT6YGtJALoQ7rPwkk',
      },
    }),
  ]);

  console.log(`✅ Created ${books.length} test books\n`);

  // Create a reading log for the first book
  const readingLog = await prisma.reading_log.create({
    data: {
      userId: user.id,
      bookId: books[0].id,
      status: 'READING',
      startedAt: new Date(),
      currentPage: 254,
      totalPages: 389,
    },
  });

  console.log('✅ Created reading log for "The Midnight Library"');
  console.log(`   Progress: ${readingLog.currentPage}/${readingLog.totalPages} pages\n`);

  // Create a reading goal
  const goal = await prisma.reading_goal.create({
    data: {
      userId: user.id,
      period: '올해',
      targetBooks: 30,
      targetPages: 10000,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      isActive: true,
    },
  });

  console.log('✅ Created reading goal');
  console.log(`   Target: ${goal.targetBooks} books, ${goal.targetPages} pages\n`);

  console.log('🎉 Setup complete! You can now start the frontend.\n');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
