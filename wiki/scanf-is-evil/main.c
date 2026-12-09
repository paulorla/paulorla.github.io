#include <stdio.h>

#define SIZE 6

int main(){    
    int password;
    int valid = 0;
    char userName[SIZE];

    //fgets(userName, SIZE , stdin);
    scanf("%5s", userName);
    scanf("%d", &password);

    for(int i = 0; i < SIZE; i++)
        printf("%c %d\n", userName[i], userName[i]);

    if(password == 1234)
        valid = 1;

    if(valid != 0){
        printf("You are logged!!!\n");
        return 0;
    }else{
        printf("Login Fail!!!\n");
        return 1;
    }
}