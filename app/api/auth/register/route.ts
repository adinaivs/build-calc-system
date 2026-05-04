import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, generateToken, setAuthCookie } from '@/lib/auth';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email('Неверный формат email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  name: z.string().min(2, 'Имя должно содержать минимум 2 символа').optional(),
});

export async function POST(request: NextRequest) {
  try {
    console.log('=== Registration attempt started ===');
    
    const body = await request.json();
    console.log('Request body:', { email: body.email, name: body.name, hasPassword: !!body.password });
    
    const { email, password, name } = registerSchema.parse(body);
    console.log('Validation passed');

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    console.log('Existing user check:', existingUser ? 'User exists' : 'User does not exist');

    if (existingUser) {
      return NextResponse.json(
        { error: 'Пользователь с таким email уже существует' },
        { status: 400 }
      );
    }

    console.log('Hashing password...');
    const passwordHash = await hashPassword(password);
    console.log('Password hashed successfully');

    console.log('Creating user in database...');
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role: 'user',
      },
    });
    console.log('User created:', { id: user.id, email: user.email });

    console.log('Generating token...');
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    console.log('Token generated');

    console.log('Setting auth cookie...');
    await setAuthCookie(token);
    console.log('Cookie set successfully');

    console.log('=== Registration completed successfully ===');
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Validation error:', error.errors);
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Registration error (detailed):', error);
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    
    return NextResponse.json(
      { error: `Ошибка при регистрации: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}` },
      { status: 500 }
    );
  }
}
