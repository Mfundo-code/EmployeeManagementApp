using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.Data.Models;
using Backend.Data.DTOs;

namespace Backend.Services
{
    public interface IEmployeeService
    {
        Task<EmployeeResponseDto?> CreateEmployeeAsync(CreateEmployeeDto createDto, int createdByUserId);
        Task<List<EmployeeResponseDto>> GetAllEmployeesAsync();
        Task<EmployeeResponseDto?> GetEmployeeByIdAsync(int id);
        Task<EmployeeResponseDto?> GetEmployeeByUserIdAsync(int userId);
        Task<EmployeeResponseDto?> UpdateEmployeeAsync(int id, UpdateEmployeeDto updateDto);
        Task<bool> DeleteEmployeeAsync(int id);
        Task<bool> DeactivateEmployeeAsync(int id);
        Task<List<EmployeeResponseDto>> GetEmployeesByManagerAsync(int managerId);
    }

    public class EmployeeService : IEmployeeService
    {
        private readonly ApplicationDbContext _context;

        public EmployeeService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<EmployeeResponseDto?> CreateEmployeeAsync(CreateEmployeeDto createDto, int createdByUserId)
        {
            // Check if email already exists
            if (await _context.Users.AnyAsync(u => u.Email == createDto.Email))
            {
                return null;
            }

            // Generate random password
            var generatedPassword = GenerateRandomPassword();
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(generatedPassword);

            // Create user
            var user = new ApplicationUser
            {
                Email = createDto.Email,
                PasswordHash = passwordHash,
                FirstName = createDto.FirstName,
                LastName = createDto.LastName,
                Role = UserRole.Employee,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            // Generate employee ID
            var employeeId = $"EMP{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(1000, 9999)}";

            // Create employee
            var employee = new Employee
            {
                EmployeeId = employeeId,
                Position = createDto.Position,
                Department = createDto.Department,
                HireDate = DateTime.UtcNow,
                Salary = createDto.Salary,
                PhoneNumber = createDto.PhoneNumber,
                Address = createDto.Address,
                DateOfBirth = createDto.DateOfBirth,
                NationalId = createDto.NationalId,
                IsActive = true,
                UserId = user.Id
            };

            _context.Employees.Add(employee);
            await _context.SaveChangesAsync();

            // Return response with generated password
            return new EmployeeResponseDto
            {
                Id = employee.Id,
                EmployeeId = employee.EmployeeId,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Position = employee.Position,
                Department = employee.Department,
                HireDate = employee.HireDate,
                Salary = employee.Salary,
                PhoneNumber = employee.PhoneNumber,
                Address = employee.Address,
                DateOfBirth = employee.DateOfBirth,
                NationalId = employee.NationalId,
                IsActive = employee.IsActive,
                Role = user.Role.ToString(),
                GeneratedPassword = generatedPassword
            };
        }

        public async Task<List<EmployeeResponseDto>> GetAllEmployeesAsync()
        {
            var employees = await _context.Employees
                .Include(e => e.User)
                .Where(e => e.IsActive)
                .OrderByDescending(e => e.HireDate)
                .ToListAsync();

            return employees.Select(e => MapToDto(e)).ToList();
        }

        public async Task<EmployeeResponseDto?> GetEmployeeByIdAsync(int id)
        {
            var employee = await _context.Employees
                .Include(e => e.User)
                .FirstOrDefaultAsync(e => e.Id == id && e.IsActive);

            return employee == null ? null : MapToDto(employee);
        }

        public async Task<EmployeeResponseDto?> GetEmployeeByUserIdAsync(int userId)
        {
            var employee = await _context.Employees
                .Include(e => e.User)
                .FirstOrDefaultAsync(e => e.UserId == userId && e.IsActive);

            return employee == null ? null : MapToDto(employee);
        }

        public async Task<EmployeeResponseDto?> UpdateEmployeeAsync(int id, UpdateEmployeeDto updateDto)
        {
            var employee = await _context.Employees
                .Include(e => e.User)
                .FirstOrDefaultAsync(e => e.Id == id && e.IsActive);

            if (employee == null) return null;

            // Update properties if provided
            if (!string.IsNullOrWhiteSpace(updateDto.Position))
                employee.Position = updateDto.Position;

            if (!string.IsNullOrWhiteSpace(updateDto.Department))
                employee.Department = updateDto.Department;

            if (updateDto.Salary.HasValue)
                employee.Salary = updateDto.Salary.Value;

            if (!string.IsNullOrWhiteSpace(updateDto.PhoneNumber))
                employee.PhoneNumber = updateDto.PhoneNumber;

            if (!string.IsNullOrWhiteSpace(updateDto.Address))
                employee.Address = updateDto.Address;

            if (updateDto.IsActive.HasValue)
            {
                employee.IsActive = updateDto.IsActive.Value;
                if (employee.User != null)
                {
                    employee.User.IsActive = updateDto.IsActive.Value;
                }
            }

            await _context.SaveChangesAsync();

            return MapToDto(employee);
        }

        public async Task<bool> DeleteEmployeeAsync(int id)
        {
            var employee = await _context.Employees.FindAsync(id);
            if (employee == null) return false;

            var user = await _context.Users.FindAsync(employee.UserId);
            if (user != null)
            {
                _context.Users.Remove(user);
            }

            _context.Employees.Remove(employee);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeactivateEmployeeAsync(int id)
        {
            var employee = await _context.Employees
                .Include(e => e.User)
                .FirstOrDefaultAsync(e => e.Id == id);

            if (employee == null) return false;

            employee.IsActive = false;
            if (employee.User != null)
            {
                employee.User.IsActive = false;
            }

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<EmployeeResponseDto>> GetEmployeesByManagerAsync(int managerId)
        {
            // For now, return all employees. You can modify this to filter by department or manager
            return await GetAllEmployeesAsync();
        }

        private EmployeeResponseDto MapToDto(Employee employee)
        {
            return new EmployeeResponseDto
            {
                Id = employee.Id,
                EmployeeId = employee.EmployeeId,
                Email = employee.User?.Email ?? string.Empty,
                FirstName = employee.User?.FirstName ?? string.Empty,
                LastName = employee.User?.LastName ?? string.Empty,
                Position = employee.Position,
                Department = employee.Department,
                HireDate = employee.HireDate,
                Salary = employee.Salary,
                PhoneNumber = employee.PhoneNumber,
                Address = employee.Address,
                DateOfBirth = employee.DateOfBirth,
                NationalId = employee.NationalId,
                IsActive = employee.IsActive,
                Role = employee.User?.Role.ToString() ?? string.Empty
            };
        }

        private static string GenerateRandomPassword()
        {
            const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
            var random = new Random();
            var password = new char[10];

            for (int i = 0; i < 10; i++)
            {
                password[i] = chars[random.Next(chars.Length)];
            }

            return new string(password);
        }
    }
}