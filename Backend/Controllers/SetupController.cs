using Microsoft.AspNetCore.Mvc;
using Backend.Data.DTOs;
using Backend.Data; // For ApplicationDbContext
using Backend.Data.Models; // For ApplicationUser and UserRole
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers
{
   [ApiController]
   [Route("api/[controller]")]
   public class SetupController : ControllerBase
   {
       private readonly ApplicationDbContext _context;

       public SetupController(ApplicationDbContext context)
       {
           _context = context;
       }

       [HttpPost("create-admin")]
       public async Task<IActionResult> CreateAdmin([FromBody] AdminCreateDto adminCreateDto)
       {
           try
           {
               // Check if user with the same email already exists
               var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == adminCreateDto.Email);
               if (existingUser != null)
               {
                   return BadRequest(new { message = "User with this email already exists." });
               }

               // Create the admin user
               var admin = new ApplicationUser
               {
                   Email = adminCreateDto.Email,
                   PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminCreateDto.Password),
                   FirstName = adminCreateDto.FirstName,
                   LastName = adminCreateDto.LastName,
                   Role = UserRole.Admin,
                   CreatedAt = DateTime.UtcNow,
                   IsActive = true
               };

               _context.Users.Add(admin);
               await _context.SaveChangesAsync();

               return Ok(new
               {
                   message = "Admin user created successfully",
                   email = adminCreateDto.Email,
                   warning = "Please change the password immediately after first login!"
               });
           }
           catch (Exception ex)
           {
               return StatusCode(500, new { message = "Internal server error", error = ex.Message });
           }
       }
   }
}